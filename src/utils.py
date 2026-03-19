"""Utility functions for the semantic segmentation system."""

import torch
import numpy as np
import random
import logging
from pathlib import Path
from typing import Dict, Any


# Class definitions
CLASS_NAMES = [
    "trees",      # 0
    "bushes",     # 1
    "grass",      # 2
    "rocks",      # 3
    "sky",        # 4
    "sand",       # 5
    "dirt",       # 6
    "gravel",     # 7
    "road",       # 8
    "background"  # 9
]

CLASS_COLORS = [
    (0, 128, 0),      # trees - green
    (0, 255, 0),      # bushes - light green
    (124, 252, 0),    # grass - lawn green
    (128, 128, 128),  # rocks - gray
    (135, 206, 235),  # sky - sky blue
    (244, 164, 96),   # sand - sandy brown
    (139, 69, 19),    # dirt - saddle brown
    (169, 169, 169),  # gravel - dark gray
    (64, 64, 64),     # road - dark gray
    (0, 0, 0)         # background - black
]


def set_random_seed(seed: int) -> None:
    """Set random seed for reproducibility.
    
    Args:
        seed: Random seed value
    """
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed(seed)
        torch.cuda.manual_seed_all(seed)
        torch.backends.cudnn.deterministic = True
        torch.backends.cudnn.benchmark = False


def setup_logging(output_dir: Path, name: str = "segmentation") -> logging.Logger:
    """Setup logging configuration.
    
    Args:
        output_dir: Directory to save log file
        name: Logger name
        
    Returns:
        Configured logger
    """
    output_dir.mkdir(parents=True, exist_ok=True)
    
    logger = logging.getLogger(name)
    logger.setLevel(logging.INFO)
    
    # Console handler
    console_handler = logging.StreamHandler()
    console_handler.setLevel(logging.INFO)
    console_format = logging.Formatter('[%(levelname)s] [%(name)s] %(message)s')
    console_handler.setFormatter(console_format)
    
    # File handler
    file_handler = logging.FileHandler(output_dir / 'log.txt')
    file_handler.setLevel(logging.DEBUG)
    file_format = logging.Formatter('[%(asctime)s] [%(levelname)s] [%(name)s] %(message)s')
    file_handler.setFormatter(file_format)
    
    logger.addHandler(console_handler)
    logger.addHandler(file_handler)
    
    return logger


def get_device() -> torch.device:
    """Get the best available device (GPU or CPU).
    
    Returns:
        torch.device object
    """
    if torch.cuda.is_available():
        device = torch.device('cuda')
        print(f"Using GPU: {torch.cuda.get_device_name(0)}")
    else:
        device = torch.device('cpu')
        print("GPU not available, using CPU (training will be slower)")
    return device


def save_checkpoint(
    model: torch.nn.Module,
    optimizer: torch.optim.Optimizer,
    epoch: int,
    metrics: Dict[str, float],
    config: Dict[str, Any],
    filepath: Path
) -> None:
    """Save model checkpoint.
    
    Args:
        model: Model to save
        optimizer: Optimizer state
        epoch: Current epoch
        metrics: Training metrics
        config: Training configuration
        filepath: Path to save checkpoint
    """
    checkpoint = {
        'epoch': epoch,
        'model_state_dict': model.state_dict(),
        'optimizer_state_dict': optimizer.state_dict(),
        'metrics': metrics,
        'config': config,
        'metadata': {
            'pytorch_version': torch.__version__,
            'cuda_available': torch.cuda.is_available(),
        }
    }
    torch.save(checkpoint, filepath)


def load_checkpoint(filepath: Path, model: torch.nn.Module, optimizer: torch.optim.Optimizer = None) -> Dict:
    """Load model checkpoint.
    
    Args:
        filepath: Path to checkpoint file
        model: Model to load weights into
        optimizer: Optional optimizer to load state into
        
    Returns:
        Checkpoint dictionary
    """
    checkpoint = torch.load(filepath, map_location='cpu')
    model.load_state_dict(checkpoint['model_state_dict'])
    
    if optimizer is not None and 'optimizer_state_dict' in checkpoint:
        optimizer.load_state_dict(checkpoint['optimizer_state_dict'])
    
    return checkpoint


def colorize_mask(mask: np.ndarray) -> np.ndarray:
    """Convert class indices to RGB colors.
    
    Args:
        mask: Mask with class indices (H, W)
        
    Returns:
        RGB image (H, W, 3)
    """
    h, w = mask.shape
    colored = np.zeros((h, w, 3), dtype=np.uint8)
    
    for class_idx, color in enumerate(CLASS_COLORS):
        colored[mask == class_idx] = color
    
    return colored
