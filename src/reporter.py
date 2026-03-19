"""Performance reporting and visualization."""

import matplotlib.pyplot as plt
import numpy as np
from pathlib import Path
from typing import Dict, Any, List
import json
import logging

from .utils import CLASS_NAMES, colorize_mask


class PerformanceReporter:
    """Generates evaluation reports and visualizations."""
    
    def __init__(self, output_dir: str, class_names: List[str] = None):
        """Initialize reporter.
        
        Args:
            output_dir: Directory to save reports
            class_names: Names of semantic classes
        """
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.class_names = class_names or CLASS_NAMES
        self.logger = logging.getLogger('segmentation.reporter')
    
    def generate_report(
        self,
        metrics: Dict[str, Any],
        training_history: Dict[str, List[float]] = None,
        model_config: Dict[str, Any] = None
    ) -> None:
        """Generate comprehensive performance report.
        
        Args:
            metrics: Evaluation metrics
            training_history: Training history (optional)
            model_config: Model configuration (optional)
        """
        self.logger.info("Generating performance report...")
        
        # Save metrics as JSON
        results_path = self.output_dir / "evaluation_results.json"
        with open(results_path, 'w') as f:
            # Convert numpy arrays to lists for JSON serialization
            metrics_json = {
                'mean_iou': metrics.get('mean_iou'),
                'per_class_iou': metrics.get('per_class_iou'),
                'test_loss': metrics.get('test_loss'),
                'num_samples': len(metrics.get('predictions', []))
            }
            json.dump(metrics_json, f, indent=2)
        
        # Generate text report
        self._generate_text_report(metrics, model_config)
        
        # Generate visualizations
        if metrics.get('mean_iou') is not None:
            self.plot_per_class_iou(metrics['per_class_iou'])
        
        if training_history is not None:
            self.plot_training_curves(
                training_history['train_loss'],
                training_history['val_loss'],
                training_history['train_iou'],
                training_history['val_iou']
            )
        
        # Identify and visualize failure cases
        if metrics.get('ground_truth') is not None:
            self._generate_failure_cases(metrics)
        
        self.logger.info(f"Report saved to {self.output_dir}")
    
    def _generate_text_report(self, metrics: Dict[str, Any], model_config: Dict[str, Any] = None) -> None:
        """Generate text report file."""
        report_path = self.output_dir / "report.txt"
        
        with open(report_path, 'w') as f:
            f.write("=" * 80 + "\n")
            f.write("SEMANTIC SEGMENTATION PERFORMANCE REPORT\n")
            f.write("=" * 80 + "\n\n")
            
            # Metrics
            if metrics.get('mean_iou') is not None:
                f.write(f"Mean IoU: {metrics['mean_iou']:.4f}\n\n")
                
                f.write("Per-Class IoU Scores:\n")
                f.write("-" * 40 + "\n")
                for i, (name, iou) in enumerate(zip(self.class_names, metrics['per_class_iou'])):
                    if np.isnan(iou):
                        f.write(f"{i}. {name:15s}: N/A (not present)\n")
                    else:
                        f.write(f"{i}. {name:15s}: {iou:.4f}\n")
                f.write("\n")
            
            if metrics.get('test_loss') is not None:
                f.write(f"Test Loss: {metrics['test_loss']:.4f}\n\n")
            
            # Model configuration
            if model_config:
                f.write("Model Configuration:\n")
                f.write("-" * 40 + "\n")
                for key, value in model_config.items():
                    f.write(f"{key}: {value}\n")
                f.write("\n")
            
            f.write("=" * 80 + "\n")
    
    def plot_training_curves(
        self,
        train_loss: List[float],
        val_loss: List[float],
        train_iou: List[float],
        val_iou: List[float]
    ) -> None:
        """Create training/validation curve plots.
        
        Args:
            train_loss: Training loss per epoch
            val_loss: Validation loss per epoch
            train_iou: Training IoU per epoch
            val_iou: Validation IoU per epoch
        """
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(15, 5))
        
        epochs = range(1, len(train_loss) + 1)
        
        # Loss curves
        ax1.plot(epochs, train_loss, 'b-', label='Train Loss')
        ax1.plot(epochs, val_loss, 'r-', label='Val Loss')
        ax1.set_xlabel('Epoch')
        ax1.set_ylabel('Loss')
        ax1.set_title('Training and Validation Loss')
        ax1.legend()
        ax1.grid(True)
        
        # IoU curves
        ax2.plot(epochs, train_iou, 'b-', label='Train IoU')
        ax2.plot(epochs, val_iou, 'r-', label='Val IoU')
        ax2.set_xlabel('Epoch')
        ax2.set_ylabel('IoU')
        ax2.set_title('Training and Validation IoU')
        ax2.legend()
        ax2.grid(True)
        
        plt.tight_layout()
        plt.savefig(self.output_dir / 'training_curves.png', dpi=150)
        plt.close()
        
        self.logger.info("Saved training curves")
    
    def plot_per_class_iou(self, per_class_iou: List[float]) -> None:
        """Create bar chart of per-class IoU scores.
        
        Args:
            per_class_iou: IoU score for each class
        """
        fig, ax = plt.subplots(figsize=(12, 6))
        
        x = range(len(self.class_names))
        colors = ['green' if not np.isnan(iou) else 'gray' for iou in per_class_iou]
        
        # Replace NaN with 0 for plotting
        plot_values = [iou if not np.isnan(iou) else 0 for iou in per_class_iou]
        
        ax.bar(x, plot_values, color=colors, alpha=0.7)
        ax.set_xlabel('Class')
        ax.set_ylabel('IoU Score')
        ax.set_title('Per-Class IoU Scores')
        ax.set_xticks(x)
        ax.set_xticklabels(self.class_names, rotation=45, ha='right')
        ax.set_ylim([0, 1])
        ax.grid(True, axis='y', alpha=0.3)
        
        plt.tight_layout()
        plt.savefig(self.output_dir / 'per_class_iou.png', dpi=150)
        plt.close()
        
        self.logger.info("Saved per-class IoU chart")
    
    def _generate_failure_cases(self, metrics: Dict[str, Any], num_cases: int = 3) -> None:
        """Identify and visualize failure cases.
        
        Args:
            metrics: Evaluation metrics with predictions and ground truth
            num_cases: Number of failure cases to visualize
        """
        failure_dir = self.output_dir / "failure_cases"
        failure_dir.mkdir(exist_ok=True)
        
        # Compute per-sample IoU
        predictions = metrics['predictions']
        ground_truth = metrics['ground_truth']
        images = metrics['images']
        
        sample_ious = []
        for pred, gt in zip(predictions, ground_truth):
            pred = pred.flatten()
            gt = gt.flatten()
            
            intersection = np.sum(pred == gt)
            union = len(pred)
            iou = intersection / union if union > 0 else 0
            sample_ious.append(iou)
        
        # Find worst cases
        worst_indices = np.argsort(sample_ious)[:num_cases]
        
        # Visualize each failure case
        for i, idx in enumerate(worst_indices):
            self.visualize_failure_case(
                images[idx][0],  # Remove batch dimension
                ground_truth[idx][0],
                predictions[idx][0],
                i + 1,
                sample_ious[idx]
            )
        
        self.logger.info(f"Generated {num_cases} failure case visualizations")
    
    def visualize_failure_case(
        self,
        image: np.ndarray,
        ground_truth: np.ndarray,
        prediction: np.ndarray,
        case_idx: int,
        iou_score: float = None
    ) -> None:
        """Create side-by-side visualization of failure case.
        
        Args:
            image: Input image (3, H, W)
            ground_truth: Ground truth mask (H, W)
            prediction: Predicted mask (H, W)
            case_idx: Case index for filename
            iou_score: IoU score for this sample
        """
        fig, axes = plt.subplots(1, 3, figsize=(15, 5))
        
        # Convert image from (C, H, W) to (H, W, C) and denormalize
        image = np.transpose(image, (1, 2, 0))
        image = np.clip(image, 0, 1)
        
        # Colorize masks
        gt_colored = colorize_mask(ground_truth)
        pred_colored = colorize_mask(prediction)
        
        # Plot
        axes[0].imshow(image)
        axes[0].set_title('Input Image')
        axes[0].axis('off')
        
        axes[1].imshow(gt_colored)
        axes[1].set_title('Ground Truth')
        axes[1].axis('off')
        
        axes[2].imshow(pred_colored)
        axes[2].set_title('Prediction')
        axes[2].axis('off')
        
        if iou_score is not None:
            fig.suptitle(f'Failure Case {case_idx} (IoU: {iou_score:.4f})', fontsize=14)
        else:
            fig.suptitle(f'Failure Case {case_idx}', fontsize=14)
        
        plt.tight_layout()
        plt.savefig(self.output_dir / f'failure_cases/case_{case_idx:03d}.png', dpi=150)
        plt.close()
