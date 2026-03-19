"""Evaluation pipeline for semantic segmentation model."""

import torch
import torch.nn as nn
from torch.utils.data import DataLoader
import numpy as np
from pathlib import Path
from typing import Dict, Any, List
from tqdm import tqdm
import logging

from .metrics import IoUCalculator


class Evaluator:
    """Handles model evaluation on test set."""
    
    def __init__(
        self,
        model: nn.Module,
        test_loader: DataLoader,
        device: torch.device,
        num_classes: int = 10
    ):
        """Initialize evaluator.
        
        Args:
            model: Model to evaluate
            test_loader: Test data loader
            device: Device to run evaluation on
            num_classes: Number of semantic classes
        """
        self.model = model
        self.test_loader = test_loader
        self.device = device
        self.num_classes = num_classes
        self.logger = logging.getLogger('segmentation.evaluator')
    
    def evaluate(self) -> Dict[str, Any]:
        """Evaluate model on test set.
        
        Returns:
            Dictionary containing:
            - 'mean_iou': float
            - 'per_class_iou': List[float]
            - 'test_loss': float (if ground truth available)
            - 'predictions': List of prediction arrays
            - 'ground_truth': List of ground truth arrays (if available)
            - 'images': List of input images
        """
        self.model.eval()
        
        iou_calculator = IoUCalculator(num_classes=self.num_classes)
        total_loss = 0.0
        has_ground_truth = False
        
        predictions_list = []
        ground_truth_list = []
        images_list = []
        
        criterion = nn.CrossEntropyLoss()
        
        with torch.no_grad():
            for images, masks in tqdm(self.test_loader, desc="Evaluating"):
                images = images.to(self.device)
                
                # Forward pass
                outputs = self.model(images)
                preds = torch.argmax(outputs, dim=1)
                
                # Store predictions and images
                predictions_list.append(preds.cpu().numpy())
                images_list.append(images.cpu().numpy())
                
                # Compute metrics if ground truth available
                if masks is not None:
                    has_ground_truth = True
                    masks = masks.to(self.device)
                    
                    loss = criterion(outputs, masks)
                    total_loss += loss.item()
                    
                    iou_calculator.update(outputs, masks)
                    ground_truth_list.append(masks.cpu().numpy())
        
        # Compute final metrics
        results = {
            'predictions': predictions_list,
            'images': images_list,
        }
        
        if has_ground_truth:
            mean_iou, per_class_iou = iou_calculator.compute()
            avg_loss = total_loss / len(self.test_loader)
            
            results['mean_iou'] = mean_iou
            results['per_class_iou'] = per_class_iou
            results['test_loss'] = avg_loss
            results['ground_truth'] = ground_truth_list
            
            self.logger.info(f"Test Loss: {avg_loss:.4f}")
            self.logger.info(f"Mean IoU: {mean_iou:.4f}")
        else:
            self.logger.info("No ground truth available, skipping metric computation")
            results['mean_iou'] = None
            results['per_class_iou'] = None
            results['test_loss'] = None
            results['ground_truth'] = None
        
        return results
    
    def predict(self, image: torch.Tensor) -> np.ndarray:
        """Generate prediction for a single image.
        
        Args:
            image: Input tensor of shape (3, H, W) or (1, 3, H, W)
            
        Returns:
            Predicted mask of shape (H, W) with class indices
        """
        self.model.eval()
        
        # Add batch dimension if needed
        if image.dim() == 3:
            image = image.unsqueeze(0)
        
        image = image.to(self.device)
        
        with torch.no_grad():
            output = self.model(image)
            pred = torch.argmax(output, dim=1)
        
        return pred.squeeze().cpu().numpy()


def load_checkpoint(checkpoint_path: str, model: nn.Module, device: torch.device) -> nn.Module:
    """Load model weights from checkpoint.
    
    Args:
        checkpoint_path: Path to checkpoint file
        model: Model instance to load weights into
        device: Device to load model on
        
    Returns:
        Model with loaded weights
    """
    checkpoint = torch.load(checkpoint_path, map_location=device)
    model.load_state_dict(checkpoint['model_state_dict'])
    model = model.to(device)
    
    logger = logging.getLogger('segmentation.evaluator')
    logger.info(f"Loaded checkpoint from {checkpoint_path}")
    logger.info(f"Checkpoint epoch: {checkpoint.get('epoch', 'unknown')}")
    logger.info(f"Checkpoint metrics: {checkpoint.get('metrics', {})}")
    
    return model
