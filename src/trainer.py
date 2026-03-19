"""Training pipeline for semantic segmentation model."""

import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from pathlib import Path
from typing import Dict
from dataclasses import dataclass
from tqdm import tqdm
import json
import logging

from .metrics import IoUCalculator


@dataclass
class TrainingConfig:
    """Configuration for training."""
    num_epochs: int = 50
    learning_rate: float = 1e-3
    batch_size: int = 8
    early_stopping_patience: int = 10
    checkpoint_interval: int = 5
    random_seed: int = 42
    output_dir: str = "./outputs"
    image_size: tuple = (256, 256)


class Trainer:
    """Handles model training with validation and checkpointing."""
    
    def __init__(
        self,
        model: nn.Module,
        train_loader: DataLoader,
        val_loader: DataLoader,
        criterion: nn.Module,
        optimizer: torch.optim.Optimizer,
        device: torch.device,
        config: TrainingConfig
    ):
        """Initialize trainer.
        
        Args:
            model: Model to train
            train_loader: Training data loader
            val_loader: Validation data loader
            criterion: Loss function
            optimizer: Optimizer
            device: Device to train on
            config: Training configuration
        """
        self.model = model
        self.train_loader = train_loader
        self.val_loader = val_loader
        self.criterion = criterion
        self.optimizer = optimizer
        self.device = device
        self.config = config
        self.logger = logging.getLogger('segmentation.trainer')
        
        self.output_dir = Path(config.output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)
        
        # Training history
        self.history = {
            'train_loss': [],
            'val_loss': [],
            'train_iou': [],
            'val_iou': [],
            'epochs': []
        }
        
        # Early stopping
        self.best_val_iou = 0.0
        self.patience_counter = 0
    
    def train_epoch(self, epoch: int) -> Dict[str, float]:
        """Train for one epoch.
        
        Args:
            epoch: Current epoch number
            
        Returns:
            Dictionary with 'loss' and 'iou' metrics
        """
        self.model.train()
        total_loss = 0.0
        iou_calculator = IoUCalculator(num_classes=10)
        
        pbar = tqdm(self.train_loader, desc=f"Epoch {epoch}/{self.config.num_epochs}")
        
        for images, masks in pbar:
            images = images.to(self.device)
            masks = masks.to(self.device)
            
            # Forward pass
            self.optimizer.zero_grad()
            outputs = self.model(images)
            loss = self.criterion(outputs, masks)
            
            # Backward pass
            loss.backward()
            self.optimizer.step()
            
            # Update metrics
            total_loss += loss.item()
            iou_calculator.update(outputs.detach(), masks)
            
            # Update progress bar
            pbar.set_postfix({'loss': f'{loss.item():.4f}'})
        
        # Compute epoch metrics
        avg_loss = total_loss / len(self.train_loader)
        mean_iou, _ = iou_calculator.compute()
        
        return {'loss': avg_loss, 'iou': mean_iou}
    
    def validate(self) -> Dict[str, float]:
        """Validate on validation set.
        
        Returns:
            Dictionary with 'loss' and 'iou' metrics
        """
        self.model.eval()
        total_loss = 0.0
        iou_calculator = IoUCalculator(num_classes=10)
        
        with torch.no_grad():
            for images, masks in tqdm(self.val_loader, desc="Validating"):
                images = images.to(self.device)
                masks = masks.to(self.device)
                
                # Forward pass
                outputs = self.model(images)
                loss = self.criterion(outputs, masks)
                
                # Update metrics
                total_loss += loss.item()
                iou_calculator.update(outputs, masks)
        
        # Compute metrics
        avg_loss = total_loss / len(self.val_loader)
        mean_iou, _ = iou_calculator.compute()
        
        return {'loss': avg_loss, 'iou': mean_iou}
    
    def save_checkpoint(self, filepath: Path, epoch: int, metrics: Dict) -> None:
        """Save model checkpoint.
        
        Args:
            filepath: Path to save checkpoint
            epoch: Current epoch
            metrics: Current metrics
        """
        checkpoint = {
            'epoch': epoch,
            'model_state_dict': self.model.state_dict(),
            'optimizer_state_dict': self.optimizer.state_dict(),
            'metrics': metrics,
            'config': {
                'num_classes': 10,
                'learning_rate': self.config.learning_rate,
                'batch_size': self.config.batch_size,
                'random_seed': self.config.random_seed,
                'image_size': self.config.image_size
            },
            'metadata': {
                'pytorch_version': torch.__version__,
                'cuda_available': torch.cuda.is_available(),
            }
        }
        torch.save(checkpoint, filepath)
        self.logger.info(f"Saved checkpoint to {filepath}")
    
    def train(self) -> Dict:
        """Main training loop with early stopping and checkpointing.
        
        Returns:
            Training history dictionary
        """
        self.logger.info("Starting training...")
        self.logger.info(f"Config: {self.config}")
        
        for epoch in range(1, self.config.num_epochs + 1):
            # Train
            train_metrics = self.train_epoch(epoch)
            
            # Validate
            val_metrics = self.validate()
            
            # Log metrics
            self.logger.info(
                f"Epoch {epoch}: "
                f"Train Loss={train_metrics['loss']:.4f}, Train IoU={train_metrics['iou']:.4f}, "
                f"Val Loss={val_metrics['loss']:.4f}, Val IoU={val_metrics['iou']:.4f}"
            )
            
            # Update history
            self.history['train_loss'].append(train_metrics['loss'])
            self.history['val_loss'].append(val_metrics['loss'])
            self.history['train_iou'].append(train_metrics['iou'])
            self.history['val_iou'].append(val_metrics['iou'])
            self.history['epochs'].append(epoch)
            
            # Save periodic checkpoint
            if epoch % self.config.checkpoint_interval == 0:
                checkpoint_path = self.output_dir / f"checkpoint_epoch_{epoch}.pth"
                self.save_checkpoint(checkpoint_path, epoch, val_metrics)
            
            # Save best model
            if val_metrics['iou'] > self.best_val_iou:
                self.best_val_iou = val_metrics['iou']
                best_model_path = self.output_dir / "best_model.pth"
                self.save_checkpoint(best_model_path, epoch, val_metrics)
                self.logger.info(f"New best model! Val IoU: {self.best_val_iou:.4f}")
                self.patience_counter = 0
            else:
                self.patience_counter += 1
            
            # Early stopping
            if self.patience_counter >= self.config.early_stopping_patience:
                self.logger.info(f"Early stopping triggered after {epoch} epochs")
                break
        
        # Save final checkpoint
        final_path = self.output_dir / "final_model.pth"
        self.save_checkpoint(final_path, epoch, val_metrics)
        
        # Save training history
        history_path = self.output_dir / "training_history.json"
        with open(history_path, 'w') as f:
            json.dump(self.history, f, indent=2)
        
        self.logger.info("Training completed!")
        self.logger.info(f"Best validation IoU: {self.best_val_iou:.4f}")
        
        return self.history
