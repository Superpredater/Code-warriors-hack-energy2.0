"""IoU metrics calculation for semantic segmentation."""

import torch
import numpy as np
from typing import Tuple, List


class IoUCalculator:
    """Computes Intersection over Union metrics for semantic segmentation."""
    
    def __init__(self, num_classes: int = 10, ignore_index: int = -1):
        """Initialize IoU calculator.
        
        Args:
            num_classes: Number of semantic classes
            ignore_index: Class index to ignore in calculation
        """
        self.num_classes = num_classes
        self.ignore_index = ignore_index
        self.reset()
    
    def reset(self) -> None:
        """Reset accumulated statistics."""
        self.intersection = np.zeros(self.num_classes, dtype=np.float64)
        self.union = np.zeros(self.num_classes, dtype=np.float64)
    
    def update(self, predictions: torch.Tensor, targets: torch.Tensor) -> None:
        """Update statistics with new batch.
        
        Args:
            predictions: Predicted class indices (B, H, W) or (B, C, H, W)
            targets: Ground truth class indices (B, H, W)
        """
        # Convert logits to predictions if needed
        if predictions.dim() == 4:
            predictions = torch.argmax(predictions, dim=1)
        
        # Move to CPU and convert to numpy
        predictions = predictions.cpu().numpy()
        targets = targets.cpu().numpy()
        
        # Flatten arrays
        predictions = predictions.flatten()
        targets = targets.flatten()
        
        # Remove ignored indices
        if self.ignore_index >= 0:
            mask = targets != self.ignore_index
            predictions = predictions[mask]
            targets = targets[mask]
        
        # Compute intersection and union for each class
        for class_idx in range(self.num_classes):
            pred_mask = predictions == class_idx
            target_mask = targets == class_idx
            
            self.intersection[class_idx] += np.sum(pred_mask & target_mask)
            self.union[class_idx] += np.sum(pred_mask | target_mask)
    
    def compute(self) -> Tuple[float, List[float]]:
        """Compute IoU metrics.
        
        Returns:
            Tuple of (mean_iou, per_class_iou)
        """
        per_class_iou = []
        
        for class_idx in range(self.num_classes):
            if self.union[class_idx] == 0:
                # Class not present in dataset
                iou = float('nan')
            else:
                iou = self.intersection[class_idx] / self.union[class_idx]
            per_class_iou.append(float(iou))
        
        # Compute mean IoU (excluding NaN values)
        valid_ious = [iou for iou in per_class_iou if not np.isnan(iou)]
        mean_iou = np.mean(valid_ious) if valid_ious else 0.0
        
        return float(mean_iou), per_class_iou
    
    def compute_iou_for_class(self, class_idx: int) -> float:
        """Compute IoU for a specific class.
        
        Args:
            class_idx: Class index
            
        Returns:
            IoU score for the class
        """
        if self.union[class_idx] == 0:
            return float('nan')
        return float(self.intersection[class_idx] / self.union[class_idx])


def compute_class_weights(train_loader, num_classes: int = 10) -> torch.Tensor:
    """Compute class weights for handling imbalance.
    
    Args:
        train_loader: Training data loader
        num_classes: Number of classes
        
    Returns:
        Class weights tensor
    """
    class_counts = np.zeros(num_classes, dtype=np.float64)
    
    print("Computing class frequencies...")
    for _, masks in train_loader:
        if masks is None:
            continue
        masks = masks.numpy()
        for class_idx in range(num_classes):
            class_counts[class_idx] += np.sum(masks == class_idx)
    
    # Compute inverse frequency weights
    total_pixels = class_counts.sum()
    class_weights = total_pixels / (num_classes * class_counts + 1e-10)
    
    # Normalize weights
    class_weights = class_weights / class_weights.sum() * num_classes
    
    return torch.from_numpy(class_weights).float()
