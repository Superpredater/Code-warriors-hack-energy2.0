"""Dataset loading and preprocessing for desert segmentation."""

import torch
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms
from PIL import Image
import numpy as np
from pathlib import Path
from typing import Tuple, Optional
import logging


class DesertDataset(Dataset):
    """PyTorch Dataset for loading desert environment images and masks."""
    
    def __init__(
        self,
        image_dir: str,
        mask_dir: Optional[str] = None,
        transform: Optional[transforms.Compose] = None,
        image_size: Tuple[int, int] = (256, 256)
    ):
        """Initialize dataset.
        
        Args:
            image_dir: Directory containing RGB images
            mask_dir: Directory containing segmentation masks (optional for test)
            transform: Optional transforms to apply
            image_size: Target image size (H, W)
        """
        self.image_dir = Path(image_dir)
        self.mask_dir = Path(mask_dir) if mask_dir else None
        self.image_size = image_size
        self.logger = logging.getLogger('segmentation.dataset')
        
        # Get list of image files
        self.image_files = sorted(list(self.image_dir.glob('*.png')) + 
                                  list(self.image_dir.glob('*.jpg')))
        
        if len(self.image_files) == 0:
            raise ValueError(f"No images found in {image_dir}")
        
        self.logger.info(f"Found {len(self.image_files)} images in {image_dir}")
        
        # Setup transforms
        if transform is None:
            self.transform = transforms.Compose([
                transforms.Resize(image_size),
                transforms.ToTensor(),
            ])
        else:
            self.transform = transform
        
        self.mask_transform = transforms.Compose([
            transforms.Resize(image_size, interpolation=transforms.InterpolationMode.NEAREST),
        ])
        
        # Validate dataset
        self._validate_dataset()
    
    def _validate_dataset(self) -> None:
        """Validate that images and masks are properly paired."""
        if self.mask_dir is None:
            return
        
        skipped = 0
        valid_files = []
        
        for img_file in self.image_files:
            mask_file = self.mask_dir / img_file.name
            
            if not mask_file.exists():
                self.logger.warning(f"Missing mask for image: {img_file.name}")
                skipped += 1
            else:
                valid_files.append(img_file)
        
        self.image_files = valid_files
        
        if skipped > 0:
            self.logger.warning(f"Skipped {skipped} images without corresponding masks")
    
    def validate_mask(self, mask: np.ndarray) -> bool:
        """Validate mask contains only values 0-9.
        
        Args:
            mask: Mask array to validate
            
        Returns:
            True if valid, False otherwise
        """
        unique_values = np.unique(mask)
        return np.all((unique_values >= 0) & (unique_values <= 9))
    
    def __len__(self) -> int:
        """Returns dataset size."""
        return len(self.image_files)
    
    def __getitem__(self, idx: int) -> Tuple[torch.Tensor, Optional[torch.Tensor]]:
        """Get image and mask pair.
        
        Args:
            idx: Sample index
            
        Returns:
            Tuple of (image, mask) tensors. Mask is None if not available.
        """
        img_file = self.image_files[idx]
        
        try:
            # Load image
            image = Image.open(img_file).convert('RGB')
            image = self.transform(image)
            
            # Load mask if available
            if self.mask_dir is not None:
                mask_file = self.mask_dir / img_file.name
                mask = Image.open(mask_file)
                mask = self.mask_transform(mask)
                mask = np.array(mask, dtype=np.int64)
                
                # Validate mask
                if not self.validate_mask(mask):
                    self.logger.error(f"Invalid mask values in {mask_file.name}")
                    raise ValueError(f"Mask contains invalid values: {np.unique(mask)}")
                
                mask = torch.from_numpy(mask).long()
            else:
                mask = None
            
            return image, mask
            
        except Exception as e:
            self.logger.error(f"Error loading {img_file.name}: {str(e)}")
            raise


def create_dataloaders(
    train_dir: str,
    val_dir: str,
    test_dir: str,
    batch_size: int,
    num_workers: int = 4,
    image_size: Tuple[int, int] = (256, 256)
) -> Tuple[DataLoader, DataLoader, DataLoader]:
    """Create train, validation, and test dataloaders.
    
    Args:
        train_dir: Training data directory
        val_dir: Validation data directory
        test_dir: Test data directory
        batch_size: Batch size
        num_workers: Number of data loading workers
        image_size: Target image size
        
    Returns:
        Tuple of (train_loader, val_loader, test_loader)
    """
    # Training dataset
    train_dataset = DesertDataset(
        image_dir=f"{train_dir}/images",
        mask_dir=f"{train_dir}/masks",
        image_size=image_size
    )
    
    # Validation dataset
    val_dataset = DesertDataset(
        image_dir=f"{val_dir}/images",
        mask_dir=f"{val_dir}/masks",
        image_size=image_size
    )
    
    # Test dataset (masks optional)
    test_mask_dir = f"{test_dir}/masks"
    if not Path(test_mask_dir).exists():
        test_mask_dir = None
    
    test_dataset = DesertDataset(
        image_dir=f"{test_dir}/images",
        mask_dir=test_mask_dir,
        image_size=image_size
    )
    
    # Create dataloaders
    train_loader = DataLoader(
        train_dataset,
        batch_size=batch_size,
        shuffle=True,
        num_workers=num_workers,
        pin_memory=True
    )
    
    val_loader = DataLoader(
        val_dataset,
        batch_size=batch_size,
        shuffle=False,
        num_workers=num_workers,
        pin_memory=True
    )
    
    test_loader = DataLoader(
        test_dataset,
        batch_size=1,
        shuffle=False,
        num_workers=num_workers
    )
    
    return train_loader, val_loader, test_loader
