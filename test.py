"""Evaluation script for semantic segmentation model.

Usage:
    python test.py --checkpoint outputs/best_model.pth --test_dir data/test --output_dir results
"""

import argparse
import torch
from pathlib import Path
import sys
import json

from src.dataset import DesertDataset
from torch.utils.data import DataLoader
from src.model import create_model
from src.evaluator import Evaluator, load_checkpoint
from src.reporter import PerformanceReporter
from src.utils import setup_logging, get_device


def parse_args():
    """Parse command line arguments."""
    parser = argparse.ArgumentParser(description='Evaluate semantic segmentation model')
    
    parser.add_argument('--checkpoint', type=str, required=True,
                        help='Path to model checkpoint')
    parser.add_argument('--test_dir', type=str, required=True,
                        help='Directory containing test images')
    parser.add_argument('--output_dir', type=str, default='results',
                        help='Directory to save evaluation results')
    parser.add_argument('--batch_size', type=int, default=1,
                        help='Batch size for evaluation')
    parser.add_argument('--num_workers', type=int, default=4,
                        help='Number of data loading workers')
    parser.add_argument('--image_size', type=int, default=256,
                        help='Image size (should match training)')
    
    return parser.parse_args()


def main():
    """Main evaluation function."""
    args = parse_args()
    
    # Setup
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    
    logger = setup_logging(output_dir, 'segmentation')
    logger.info("Starting evaluation script")
    logger.info(f"Arguments: {args}")
    
    # Get device
    device = get_device()
    
    try:
        # Check checkpoint exists
        checkpoint_path = Path(args.checkpoint)
        if not checkpoint_path.exists():
            logger.error(f"Checkpoint not found: {checkpoint_path}")
            return 1
        
        # Create test dataset
        logger.info("Loading test dataset...")
        test_mask_dir = f"{args.test_dir}/masks"
        if not Path(test_mask_dir).exists():
            logger.warning("Test masks not found, will generate predictions only")
            test_mask_dir = None
        
        test_dataset = DesertDataset(
            image_dir=f"{args.test_dir}/images",
            mask_dir=test_mask_dir,
            image_size=(args.image_size, args.image_size)
        )
        
        test_loader = DataLoader(
            test_dataset,
            batch_size=args.batch_size,
            shuffle=False,
            num_workers=args.num_workers
        )
        
        logger.info(f"Test samples: {len(test_dataset)}")
        
        # Load model
        logger.info("Loading model...")
        model = create_model(num_classes=10)
        model = load_checkpoint(args.checkpoint, model, device)
        model.eval()
        
        # Create evaluator
        evaluator = Evaluator(
            model=model,
            test_loader=test_loader,
            device=device,
            num_classes=10
        )
        
        # Evaluate
        logger.info("Running evaluation...")
        results = evaluator.evaluate()
        
        # Load training history if available
        checkpoint_dir = checkpoint_path.parent
        history_path = checkpoint_dir / "training_history.json"
        training_history = None
        if history_path.exists():
            with open(history_path, 'r') as f:
                training_history = json.load(f)
            logger.info("Loaded training history")
        
        # Load model config from checkpoint
        checkpoint = torch.load(args.checkpoint, map_location='cpu')
        model_config = checkpoint.get('config', {})
        
        # Generate report
        logger.info("Generating performance report...")
        reporter = PerformanceReporter(output_dir=args.output_dir)
        reporter.generate_report(
            metrics=results,
            training_history=training_history,
            model_config=model_config
        )
        
        # Print summary
        if results.get('mean_iou') is not None:
            logger.info(f"Mean IoU: {results['mean_iou']:.4f}")
            logger.info(f"Test Loss: {results['test_loss']:.4f}")
        else:
            logger.info("Predictions generated (no ground truth for metrics)")
        
        logger.info(f"Results saved to {output_dir}")
        logger.info("Evaluation completed successfully!")
        
        return 0
        
    except Exception as e:
        logger.error(f"Evaluation failed: {str(e)}", exc_info=True)
        return 1


if __name__ == '__main__':
    sys.exit(main())
