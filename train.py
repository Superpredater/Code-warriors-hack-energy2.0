"""Training script for semantic segmentation model.

Usage:
    python train.py --data_dir data --output_dir outputs --epochs 50 --batch_size 8
"""

import argparse
import torch
import torch.nn as nn
from pathlib import Path
import sys

from src.dataset import create_dataloaders
from src.model import create_model
from src.trainer import Trainer, TrainingConfig
from src.metrics import compute_class_weights
from src.utils import set_random_seed, setup_logging, get_device


def parse_args():
    """Parse command line arguments."""
    parser = argparse.ArgumentParser(description='Train semantic segmentation model')
    
    parser.add_argument('--data_dir', type=str, required=True,
                        help='Root directory containing train/val/test folders')
    parser.add_argument('--output_dir', type=str, default='outputs',
                        help='Directory to save outputs')
    parser.add_argument('--epochs', type=int, default=50,
                        help='Number of training epochs')
    parser.add_argument('--batch_size', type=int, default=8,
                        help='Batch size for training')
    parser.add_argument('--learning_rate', type=float, default=1e-3,
                        help='Learning rate')
    parser.add_argument('--early_stopping_patience', type=int, default=10,
                        help='Early stopping patience')
    parser.add_argument('--checkpoint_interval', type=int, default=5,
                        help='Save checkpoint every N epochs')
    parser.add_argument('--seed', type=int, default=42,
                        help='Random seed for reproducibility')
    parser.add_argument('--num_workers', type=int, default=4,
                        help='Number of data loading workers')
    parser.add_argument('--image_size', type=int, default=256,
                        help='Image size (will be resized to image_size x image_size)')
    
    return parser.parse_args()


def main():
    """Main training function."""
    args = parse_args()
    
    # Setup
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    
    logger = setup_logging(output_dir, 'segmentation')
    logger.info("Starting training script")
    logger.info(f"Arguments: {args}")
    
    # Set random seed
    set_random_seed(args.seed)
    logger.info(f"Random seed set to {args.seed}")
    
    # Get device
    device = get_device()
    
    try:
        # Create dataloaders
        logger.info("Loading datasets...")
        train_loader, val_loader, test_loader = create_dataloaders(
            train_dir=f"{args.data_dir}/train",
            val_dir=f"{args.data_dir}/val",
            test_dir=f"{args.data_dir}/test",
            batch_size=args.batch_size,
            num_workers=args.num_workers,
            image_size=(args.image_size, args.image_size)
        )
        
        logger.info(f"Train samples: {len(train_loader.dataset)}")
        logger.info(f"Val samples: {len(val_loader.dataset)}")
        logger.info(f"Test samples: {len(test_loader.dataset)}")
        
        # Compute class weights
        logger.info("Computing class weights...")
        class_weights = compute_class_weights(train_loader, num_classes=10)
        logger.info(f"Class weights: {class_weights.numpy()}")
        class_weights = class_weights.to(device)
        
        # Create model
        logger.info("Creating model...")
        model = create_model(num_classes=10)
        model = model.to(device)
        
        # Count parameters
        num_params = sum(p.numel() for p in model.parameters() if p.requires_grad)
        logger.info(f"Model parameters: {num_params:,}")
        
        # Create loss and optimizer
        criterion = nn.CrossEntropyLoss(weight=class_weights)
        optimizer = torch.optim.Adam(model.parameters(), lr=args.learning_rate)
        
        # Create training config
        config = TrainingConfig(
            num_epochs=args.epochs,
            learning_rate=args.learning_rate,
            batch_size=args.batch_size,
            early_stopping_patience=args.early_stopping_patience,
            checkpoint_interval=args.checkpoint_interval,
            random_seed=args.seed,
            output_dir=args.output_dir,
            image_size=(args.image_size, args.image_size)
        )
        
        # Create trainer
        trainer = Trainer(
            model=model,
            train_loader=train_loader,
            val_loader=val_loader,
            criterion=criterion,
            optimizer=optimizer,
            device=device,
            config=config
        )
        
        # Train
        history = trainer.train()
        
        logger.info("Training completed successfully!")
        logger.info(f"Best validation IoU: {trainer.best_val_iou:.4f}")
        logger.info(f"Outputs saved to {output_dir}")
        
        return 0
        
    except Exception as e:
        logger.error(f"Training failed: {str(e)}", exc_info=True)
        return 1


if __name__ == '__main__':
    sys.exit(main())
