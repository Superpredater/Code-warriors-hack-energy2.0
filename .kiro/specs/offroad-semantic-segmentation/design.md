# Design Document: Offroad Semantic Segmentation

## Overview

This design document specifies the architecture and implementation approach for a semantic segmentation system that processes synthetic desert environment images. The system will classify each pixel into one of 10 semantic classes using a deep learning model trained on the Duality AI Falcon dataset.

The system consists of five main components:
1. **Dataset Management**: Loading and preprocessing RGB images and segmentation masks
2. **Model Architecture**: A semantic segmentation neural network (U-Net based)
3. **Training Pipeline**: Model training with validation and checkpointing
4. **Evaluation Pipeline**: Performance measurement on test data
5. **Reporting System**: Metrics visualization and failure case analysis

The implementation will use PyTorch as the deep learning framework, with support for both GPU and CPU execution. The system is designed for a hackathon context, prioritizing rapid development while maintaining code quality and reproducibility.

## Architecture

### System Architecture

The system follows a modular pipeline architecture with clear separation of concerns:

```mermaid
graph TD
    A[Dataset Files] --> B[Dataset_Loader]
    B --> C[Training_Pipeline]
    B --> D[Evaluation_Pipeline]
    C --> E[Model_Checkpoint]
    E --> D
    D --> F[IoU_Calculator]
    F --> G[Performance_Reporter]
    G --> H[Report & Visualizations]
    C --> I[Training Logs]
```

### Component Responsibilities

**Dataset_Loader**:
- Loads RGB images and segmentation masks from disk
- Validates mask values are in valid range [0-9]
- Applies preprocessing (normalization, resizing if needed)
- Provides PyTorch DataLoader instances for train/val/test splits
- Handles corrupted or missing files gracefully

**Segmentation_Model**:
- Implements U-Net architecture with encoder-decoder structure
- Takes RGB images as input (3 channels)
- Outputs pixel-wise class predictions (10 classes)
- Supports loading from checkpoints

**Training_Pipeline**:
- Orchestrates the training loop
- Computes class weights for handling imbalance
- Implements early stopping based on validation loss
- Saves checkpoints at regular intervals and best model
- Logs metrics (loss, IoU) per epoch
- Supports configurable hyperparameters

**Evaluation_Pipeline**:
- Loads trained model from checkpoint
- Generates predictions on test set
- Computes evaluation metrics
- Handles test sets with or without ground truth

**IoU_Calculator**:
- Computes per-class Intersection over Union
- Computes mean IoU across all classes
- Handles edge cases (classes not present in batch)

**Performance_Reporter**:
- Generates comprehensive evaluation report
- Creates training/validation curve visualizations
- Identifies and documents failure cases
- Produces side-by-side comparisons (input, ground truth, prediction)

### Technology Stack

- **Framework**: PyTorch 2.0+
- **Image Processing**: torchvision, PIL
- **Numerical Computing**: NumPy
- **Visualization**: Matplotlib
- **Metrics**: torchmetrics or custom implementation
- **Configuration**: argparse for CLI, Python dataclasses for config objects
- **Environment**: Python 3.8+, Conda/Miniconda

## Components and Interfaces

### Dataset_Loader

```python
class DesertDataset(torch.utils.data.Dataset):
    """
    PyTorch Dataset for loading desert environment images and masks.
    """
    def __init__(self, image_dir: str, mask_dir: str, transform=None):
        """
        Args:
            image_dir: Directory containing RGB images
            mask_dir: Directory containing segmentation masks
            transform: Optional transforms to apply
        """
        pass
    
    def __getitem__(self, idx: int) -> Tuple[torch.Tensor, torch.Tensor]:
        """Returns (image, mask) pair."""
        pass
    
    def __len__(self) -> int:
        """Returns dataset size."""
        pass
    
    def validate_mask(self, mask: np.ndarray) -> bool:
        """Validates mask contains only values 0-9."""
        pass

def create_dataloaders(
    train_dir: str,
    val_dir: str,
    test_dir: str,
    batch_size: int,
    num_workers: int = 4
) -> Tuple[DataLoader, DataLoader, DataLoader]:
    """
    Creates train, validation, and test dataloaders.
    
    Returns:
        Tuple of (train_loader, val_loader, test_loader)
    """
    pass
```

**Preprocessing Transforms**:
- Resize images to consistent size (e.g., 256x256 or 512x512)
- Normalize RGB values to [0, 1] or ImageNet statistics
- Convert to PyTorch tensors
- No data augmentation initially (can be added if time permits)

### Segmentation_Model

```python
class UNet(nn.Module):
    """
    U-Net architecture for semantic segmentation.
    
    Architecture:
    - Encoder: 4 downsampling blocks (conv + pool)
    - Bottleneck: 2 conv layers
    - Decoder: 4 upsampling blocks (upconv + skip connection + conv)
    - Output: 1x1 conv to produce 10-channel output
    """
    def __init__(self, in_channels: int = 3, num_classes: int = 10):
        """
        Args:
            in_channels: Number of input channels (3 for RGB)
            num_classes: Number of output classes (10)
        """
        pass
    
    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        Args:
            x: Input tensor of shape (B, 3, H, W)
        
        Returns:
            Output tensor of shape (B, 10, H, W)
        """
        pass

def create_model(num_classes: int = 10, pretrained: bool = False) -> nn.Module:
    """
    Factory function to create segmentation model.
    
    Args:
        num_classes: Number of semantic classes
        pretrained: Whether to use pretrained encoder weights
    
    Returns:
        Initialized model
    """
    pass
```

**Model Architecture Details**:
- Use standard U-Net with skip connections
- Encoder: [64, 128, 256, 512] channels
- Decoder: [512, 256, 128, 64] channels
- Activation: ReLU
- Normalization: BatchNorm2d
- Output: No activation (logits for CrossEntropyLoss)

**Alternative**: Could use torchvision's segmentation models (DeepLabV3, FCN) if time permits, but U-Net is simpler and sufficient.

### Training_Pipeline

```python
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
        pass
    
    def train_epoch(self, epoch: int) -> Dict[str, float]:
        """
        Trains for one epoch.
        
        Returns:
            Dictionary with 'loss' and 'iou' metrics
        """
        pass
    
    def validate(self) -> Dict[str, float]:
        """
        Validates on validation set.
        
        Returns:
            Dictionary with 'loss' and 'iou' metrics
        """
        pass
    
    def train(self) -> None:
        """Main training loop with early stopping and checkpointing."""
        pass
    
    def save_checkpoint(self, path: str, epoch: int, metrics: Dict) -> None:
        """Saves model checkpoint with metadata."""
        pass
    
    def compute_class_weights(self, train_loader: DataLoader) -> torch.Tensor:
        """Computes class weights for handling imbalance."""
        pass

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
```

**Loss Function**:
- CrossEntropyLoss with class weights
- Class weights computed as inverse frequency: `weight[c] = 1 / freq[c]`
- Normalized so weights sum to num_classes

**Optimizer**:
- Adam optimizer (good default for segmentation)
- Learning rate: 1e-3 (can be tuned)
- Optional: Learning rate scheduler (ReduceLROnPlateau)

**Early Stopping**:
- Monitor validation loss
- Stop if no improvement for N epochs (default: 10)
- Save best model based on validation IoU

### Evaluation_Pipeline

```python
class Evaluator:
    """Handles model evaluation on test set."""
    
    def __init__(
        self,
        model: nn.Module,
        test_loader: DataLoader,
        device: torch.device,
        num_classes: int = 10
    ):
        pass
    
    def evaluate(self) -> Dict[str, Any]:
        """
        Evaluates model on test set.
        
        Returns:
            Dictionary containing:
            - 'mean_iou': float
            - 'per_class_iou': List[float]
            - 'test_loss': float
            - 'predictions': List of prediction arrays
            - 'ground_truth': List of ground truth arrays (if available)
        """
        pass
    
    def predict(self, image: torch.Tensor) -> np.ndarray:
        """
        Generates prediction for a single image.
        
        Args:
            image: Input tensor of shape (3, H, W)
        
        Returns:
            Predicted mask of shape (H, W) with class indices
        """
        pass

def load_checkpoint(checkpoint_path: str, model: nn.Module) -> nn.Module:
    """
    Loads model weights from checkpoint.
    
    Args:
        checkpoint_path: Path to checkpoint file
        model: Model instance to load weights into
    
    Returns:
        Model with loaded weights
    """
    pass
```

### IoU_Calculator

```python
class IoUCalculator:
    """Computes Intersection over Union metrics."""
    
    def __init__(self, num_classes: int = 10, ignore_index: int = -1):
        """
        Args:
            num_classes: Number of semantic classes
            ignore_index: Class index to ignore in calculation
        """
        self.num_classes = num_classes
        self.ignore_index = ignore_index
        self.reset()
    
    def reset(self) -> None:
        """Resets accumulated statistics."""
        pass
    
    def update(self, predictions: torch.Tensor, targets: torch.Tensor) -> None:
        """
        Updates statistics with new batch.
        
        Args:
            predictions: Predicted class indices (B, H, W)
            targets: Ground truth class indices (B, H, W)
        """
        pass
    
    def compute(self) -> Tuple[float, List[float]]:
        """
        Computes IoU metrics.
        
        Returns:
            Tuple of (mean_iou, per_class_iou)
        """
        pass
    
    def compute_iou_for_class(self, class_idx: int) -> float:
        """Computes IoU for a specific class."""
        pass
```

**IoU Calculation**:
- For each class c: `IoU[c] = intersection[c] / union[c]`
- `intersection[c] = sum((pred == c) & (target == c))`
- `union[c] = sum((pred == c) | (target == c))`
- Mean IoU: average of per-class IoU scores
- Handle division by zero (class not present): exclude from mean or set to 0

### Performance_Reporter

```python
class PerformanceReporter:
    """Generates evaluation reports and visualizations."""
    
    def __init__(self, output_dir: str, class_names: List[str]):
        """
        Args:
            output_dir: Directory to save reports
            class_names: Names of semantic classes
        """
        pass
    
    def generate_report(
        self,
        metrics: Dict[str, Any],
        training_history: Dict[str, List[float]],
        model_config: Dict[str, Any]
    ) -> None:
        """
        Generates comprehensive performance report.
        
        Creates:
        - report.txt with metrics and configuration
        - training_curves.png with loss/IoU plots
        - per_class_iou.png bar chart
        - failure_cases/ directory with visualizations
        """
        pass
    
    def plot_training_curves(
        self,
        train_loss: List[float],
        val_loss: List[float],
        train_iou: List[float],
        val_iou: List[float]
    ) -> None:
        """Creates training/validation curve plots."""
        pass
    
    def plot_per_class_iou(self, per_class_iou: List[float]) -> None:
        """Creates bar chart of per-class IoU scores."""
        pass
    
    def identify_failure_cases(
        self,
        predictions: List[np.ndarray],
        ground_truth: List[np.ndarray],
        images: List[np.ndarray],
        per_sample_iou: List[float],
        num_cases: int = 3
    ) -> List[int]:
        """
        Identifies worst-performing samples.
        
        Args:
            predictions: List of predicted masks
            ground_truth: List of ground truth masks
            images: List of input images
            per_sample_iou: IoU score for each sample
            num_cases: Number of failure cases to identify
        
        Returns:
            Indices of worst-performing samples
        """
        pass
    
    def visualize_failure_case(
        self,
        image: np.ndarray,
        ground_truth: np.ndarray,
        prediction: np.ndarray,
        case_idx: int
    ) -> None:
        """Creates side-by-side visualization of failure case."""
        pass
```

**Report Contents**:
1. Text report (report.txt):
   - Mean IoU score
   - Per-class IoU scores with class names
   - Test loss
   - Model architecture summary
   - Hyperparameters used
   - Training configuration (epochs, batch size, etc.)
   - Random seed
   - Hardware/software environment

2. Visualizations:
   - Training curves: loss and IoU over epochs
   - Per-class IoU bar chart
   - Failure case visualizations (3+ cases)

3. Failure case format:
   - Three-panel image: input | ground truth | prediction
   - Color-coded segmentation masks
   - IoU score for that sample
   - Saved as failure_case_001.png, etc.

## Data Models

### Class Labels

The system uses 10 semantic classes with integer encoding:

```python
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
```

### Dataset Structure

Expected directory structure:
```
dataset/
├── train/
│   ├── images/
│   │   ├── 000001.png
│   │   ├── 000002.png
│   │   └── ...
│   └── masks/
│       ├── 000001.png
│       ├── 000002.png
│       └── ...
├── val/
│   ├── images/
│   └── masks/
└── test/
    ├── images/
    └── masks/  (optional)
```

**Image Format**:
- RGB images: PNG format, 3 channels, uint8
- Segmentation masks: PNG format, 1 channel, uint8
- Mask values: integers in range [0, 9]
- Image dimensions: variable (will be resized to fixed size)

### Model Checkpoint Format

```python
checkpoint = {
    'epoch': int,
    'model_state_dict': OrderedDict,
    'optimizer_state_dict': OrderedDict,
    'train_loss': float,
    'val_loss': float,
    'val_iou': float,
    'config': {
        'num_classes': int,
        'learning_rate': float,
        'batch_size': int,
        'random_seed': int,
        # ... other hyperparameters
    },
    'metadata': {
        'pytorch_version': str,
        'cuda_available': bool,
        'timestamp': str,
    }
}
```

Checkpoint files saved as: `checkpoint_epoch_{N}.pth` and `best_model.pth`

### Training History

```python
training_history = {
    'train_loss': List[float],  # Loss per epoch
    'val_loss': List[float],    # Validation loss per epoch
    'train_iou': List[float],   # Training IoU per epoch
    'val_iou': List[float],     # Validation IoU per epoch
    'learning_rates': List[float],  # LR per epoch (if using scheduler)
    'epochs': List[int]
}
```

Saved as JSON file: `training_history.json`

### Evaluation Results

```python
evaluation_results = {
    'mean_iou': float,
    'per_class_iou': {
        'trees': float,
        'bushes': float,
        # ... for all classes
    },
    'test_loss': float,
    'num_samples': int,
    'model_checkpoint': str,  # Path to checkpoint used
    'timestamp': str
}
```

Saved as JSON file: `evaluation_results.json`


## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Image-Mask Correspondence

For any valid dataset directory structure, the Dataset_Loader should load matching pairs of RGB images and segmentation masks, where each image has exactly one corresponding mask with the same filename.

**Validates: Requirements 1.1, 1.2**

### Property 2: Mask Validation

For any loaded segmentation mask, all pixel values should be integers in the range [0, 9] corresponding to valid class labels.

**Validates: Requirements 1.3**

### Property 3: Graceful Error Handling for Corrupted Files

For any dataset containing corrupted or missing image files, the Dataset_Loader should log an error for each problematic file and continue loading valid samples without crashing.

**Validates: Requirements 1.4**

### Property 4: Image Normalization

For any RGB image processed by the Dataset_Loader, the output tensor values should be in the range [0, 1] (or [-1, 1] if using ImageNet normalization).

**Validates: Requirements 1.5**

### Property 5: Split Preservation

For any dataset with train/validation/test splits, the Dataset_Loader should maintain the split boundaries such that no sample appears in multiple splits.

**Validates: Requirements 1.6**

### Property 6: Validation After Each Epoch

For any training run with N epochs, the Training_Pipeline should perform validation exactly N times, once after each training epoch, and record validation metrics for each.

**Validates: Requirements 2.2, 2.5**

### Property 7: Checkpoint Interval Consistency

For any training run with N epochs and checkpoint interval K, the Training_Pipeline should save checkpoints at epochs K, 2K, 3K, ..., up to the largest multiple of K that is ≤ N.

**Validates: Requirements 2.3**

### Property 8: Early Stopping Trigger

For any training run with early stopping patience P, if validation loss does not improve for P consecutive epochs, training should terminate before reaching the maximum number of epochs.

**Validates: Requirements 2.4**

### Property 9: Hyperparameter Configuration

For any set of hyperparameters (learning rate, batch size, number of epochs), setting these values in the training configuration should result in the Training_Pipeline using exactly those values during execution.

**Validates: Requirements 2.6**

### Property 10: GPU Utilization

For any training or evaluation run, when a CUDA-capable GPU is available, model tensors and data tensors should be placed on the GPU device; otherwise, they should be on CPU with a warning logged.

**Validates: Requirements 2.7, 6.4**

### Property 11: Complete Test Predictions

For any test dataset containing N images, the Evaluation_Pipeline should generate exactly N predictions, one for each image.

**Validates: Requirements 3.2**

### Property 12: Per-Class IoU Computation

For any batch of predictions and ground truth masks, the IoU_Calculator should compute IoU scores for all 10 semantic classes, even if some classes are not present in that batch (returning 0 or NaN for absent classes).

**Validates: Requirements 3.3, 9.4**

### Property 13: Mean IoU Calculation

For any set of per-class IoU scores, the mean IoU should equal the arithmetic mean of all valid (non-NaN) per-class IoU values.

**Validates: Requirements 3.4**

### Property 14: Prediction Without Ground Truth

For any test dataset where ground truth masks are not provided, the Evaluation_Pipeline should generate predictions for all images without attempting to compute IoU or loss metrics.

**Validates: Requirements 3.6**

### Property 15: Comprehensive Report Content

For any evaluation run, the Performance_Reporter should generate a report containing: mean IoU, per-class IoU for all 10 classes, model architecture description, all hyperparameters, training configuration, and the random seed used.

**Validates: Requirements 4.1, 4.2, 4.7, 10.3**

### Property 16: Training Curve Visualization

For any training history with recorded loss and IoU values over epochs, the Performance_Reporter should generate plots showing both training and validation curves for loss and IoU.

**Validates: Requirements 4.3, 4.4**

### Property 17: Failure Case Identification

For any evaluation with at least 3 test samples, the Performance_Reporter should identify and visualize at least 3 failure cases (samples with lowest IoU scores).

**Validates: Requirements 4.5**

### Property 18: Failure Case Visualization Completeness

For any identified failure case, the visualization should include three components: the original RGB image, the ground truth segmentation mask, and the predicted segmentation mask, displayed side-by-side.

**Validates: Requirements 4.6**

### Property 19: Checkpoint Completeness

For any saved Model_Checkpoint, the file should contain: model state dict (weights), optimizer state dict, architecture configuration, training hyperparameters, current epoch number, validation metrics, and environment metadata (PyTorch version, CUDA availability, timestamp).

**Validates: Requirements 5.2, 10.4**

### Property 20: Model Checkpoint Round-Trip

For any trained model, saving the model to a checkpoint and then loading it back should produce a model that generates identical predictions for the same input images.

**Validates: Requirements 5.4**

### Property 21: Best Model Selection

For any training run, the saved "best_model.pth" checkpoint should correspond to the epoch with the highest validation IoU score among all epochs.

**Validates: Requirements 5.5**

### Property 22: Script Error Exit Codes

For any execution of train.py or test.py that encounters an error (invalid arguments, missing files, runtime exceptions), the script should log a descriptive error message and exit with a non-zero status code.

**Validates: Requirements 7.4, 8.4**

### Property 23: CLI Argument Parsing

For any valid combination of command-line arguments provided to train.py or test.py, the script should successfully parse all arguments and use them to configure the pipeline.

**Validates: Requirements 7.2, 8.2**

### Property 24: Training Output Persistence

For any successful execution of train.py with output directory D, the directory D should contain: at least one checkpoint file, training history JSON, and training logs.

**Validates: Requirements 7.3**

### Property 25: Evaluation Output Persistence

For any successful execution of test.py with output directory D, the directory D should contain: evaluation results JSON, performance report text file, and visualization images.

**Validates: Requirements 8.3**

### Property 26: Class Frequency Computation

For any training dataset, the Training_Pipeline should compute the frequency of each of the 10 classes by counting pixel occurrences across all training masks.

**Validates: Requirements 9.1**

### Property 27: Class Weight Application

For any training dataset where class frequencies vary by more than a threshold (e.g., 10x difference between most and least common), the Training_Pipeline should compute inverse frequency weights and apply them to the loss function.

**Validates: Requirements 9.2**

### Property 28: Class Distribution Logging

For any training run, the Training_Pipeline should log the computed class frequencies and the class weights applied to the loss function before training begins.

**Validates: Requirements 9.3**

### Property 29: Reproducibility with Random Seed

For any training configuration with a specified random seed S, running the Training_Pipeline twice with the same seed and configuration should produce identical training and validation metrics at each epoch.

**Validates: Requirements 10.2**

## Error Handling

The system implements comprehensive error handling at multiple levels:

### Dataset Loading Errors

**Corrupted or Missing Files**:
- Detection: Try-catch blocks around image loading operations
- Handling: Log warning with filename, skip sample, continue with remaining data
- User feedback: Summary of skipped files at end of loading

**Invalid Mask Values**:
- Detection: Check that all mask values are in [0, 9] after loading
- Handling: Log error with filename and invalid values found, skip sample
- User feedback: Clear error message indicating which files have invalid masks

**Mismatched Image-Mask Pairs**:
- Detection: Check that each image has a corresponding mask file
- Handling: Log warning, skip unpaired samples
- User feedback: List of unpaired files

### Training Errors

**Out of Memory**:
- Detection: Catch CUDA out-of-memory exceptions
- Handling: Log error with suggestion to reduce batch size
- User feedback: Clear message with recommended batch size reduction

**NaN Loss**:
- Detection: Check for NaN in loss value after each batch
- Handling: Log error, save emergency checkpoint, terminate training
- User feedback: Diagnostic information about batch that caused NaN

**Checkpoint Save Failures**:
- Detection: Try-catch around checkpoint saving
- Handling: Log error, continue training (don't crash)
- User feedback: Warning that checkpoint was not saved

### Evaluation Errors

**Model Loading Failures**:
- Detection: Try-catch around checkpoint loading
- Handling: Log error with checkpoint path, exit gracefully
- User feedback: Clear message about invalid checkpoint file

**Missing Test Data**:
- Detection: Check that test directory exists and contains images
- Handling: Log error, exit gracefully
- User feedback: Clear message about missing test data

**Prediction Failures**:
- Detection: Try-catch around model forward pass
- Handling: Log error with image filename, skip sample, continue
- User feedback: Summary of failed predictions

### Configuration Errors

**Invalid Hyperparameters**:
- Detection: Validate hyperparameters before training (e.g., learning rate > 0)
- Handling: Raise ValueError with descriptive message
- User feedback: Clear message about which parameter is invalid and valid range

**Missing Dependencies**:
- Detection: Try importing required packages at startup
- Handling: Log error listing missing packages, exit
- User feedback: Installation instructions for missing packages

**GPU Not Available**:
- Detection: Check torch.cuda.is_available()
- Handling: Fall back to CPU, log warning
- User feedback: Warning message that training will be slower on CPU

### Error Logging Format

All errors logged with structured format:
```
[TIMESTAMP] [LEVEL] [COMPONENT] Message
```

Levels: DEBUG, INFO, WARNING, ERROR, CRITICAL

Components: DataLoader, Trainer, Evaluator, Reporter, Main

Example:
```
[2024-01-15 10:23:45] [ERROR] [DataLoader] Failed to load image: train/images/000123.png - File corrupted
[2024-01-15 10:23:45] [WARNING] [DataLoader] Skipping sample 000123
```

## Testing Strategy

The testing strategy employs a dual approach combining unit tests for specific scenarios and property-based tests for comprehensive coverage.

### Unit Testing

Unit tests focus on:

1. **Specific Examples**: Concrete test cases with known inputs and expected outputs
   - Example: Load a specific test image and verify dimensions
   - Example: Compute IoU for a simple 2x2 mask with known result

2. **Edge Cases**: Boundary conditions and special scenarios
   - Empty datasets
   - Single-sample datasets
   - All pixels belonging to one class
   - Classes not present in ground truth
   - Zero-sized images (should error)

3. **Integration Points**: Component interactions
   - DataLoader → Model → Evaluator pipeline
   - Checkpoint save → load → predict workflow
   - Training → validation → early stopping flow

4. **Error Conditions**: Verify error handling
   - Corrupted image files
   - Invalid mask values
   - Missing checkpoint files
   - Invalid hyperparameters

**Unit Test Framework**: pytest

**Example Unit Tests**:
```python
def test_load_single_image():
    """Test loading a single known image."""
    dataset = DesertDataset("test_data/images", "test_data/masks")
    image, mask = dataset[0]
    assert image.shape == (3, 256, 256)
    assert mask.shape == (256, 256)

def test_iou_perfect_match():
    """Test IoU calculation for perfect prediction."""
    pred = torch.tensor([[0, 1], [2, 3]])
    target = torch.tensor([[0, 1], [2, 3]])
    iou_calc = IoUCalculator(num_classes=10)
    iou_calc.update(pred, target)
    mean_iou, per_class_iou = iou_calc.compute()
    assert mean_iou == 1.0

def test_invalid_mask_values():
    """Test that invalid mask values are detected."""
    with pytest.raises(ValueError):
        mask = np.array([[0, 1], [2, 15]])  # 15 is invalid
        dataset = DesertDataset("test_data/images", "test_data/masks")
        dataset.validate_mask(mask)
```

### Property-Based Testing

Property-based tests verify universal properties across many randomly generated inputs. Each test runs a minimum of 100 iterations with different random inputs.

**Property Test Framework**: Hypothesis (for Python)

**Configuration**:
```python
from hypothesis import given, settings
import hypothesis.strategies as st

@settings(max_examples=100)  # Minimum 100 iterations
```

**Test Tagging**: Each property test includes a comment referencing the design property:
```python
# Feature: offroad-semantic-segmentation, Property 2: Mask Validation
@given(mask=st.arrays(dtype=np.uint8, shape=(256, 256)))
def test_mask_validation_property(mask):
    """For any mask, validation should accept only values 0-9."""
    ...
```

**Property Test Examples**:

1. **Property 2: Mask Validation**
```python
# Feature: offroad-semantic-segmentation, Property 2: Mask Validation
@given(mask=st.arrays(dtype=np.uint8, shape=(256, 256), 
                      elements=st.integers(min_value=0, max_value=9)))
@settings(max_examples=100)
def test_valid_masks_accepted(mask):
    """For any mask with values 0-9, validation should pass."""
    dataset = DesertDataset("test_data/images", "test_data/masks")
    assert dataset.validate_mask(mask) == True

@given(mask=st.arrays(dtype=np.uint8, shape=(256, 256),
                      elements=st.integers(min_value=10, max_value=255)))
@settings(max_examples=100)
def test_invalid_masks_rejected(mask):
    """For any mask with values outside 0-9, validation should fail."""
    dataset = DesertDataset("test_data/images", "test_data/masks")
    assert dataset.validate_mask(mask) == False
```

2. **Property 4: Image Normalization**
```python
# Feature: offroad-semantic-segmentation, Property 4: Image Normalization
@given(image=st.arrays(dtype=np.uint8, shape=(256, 256, 3),
                       elements=st.integers(min_value=0, max_value=255)))
@settings(max_examples=100)
def test_image_normalization_range(image):
    """For any RGB image, normalized output should be in [0, 1]."""
    transform = get_preprocessing_transform()
    normalized = transform(image)
    assert normalized.min() >= 0.0
    assert normalized.max() <= 1.0
```

3. **Property 13: Mean IoU Calculation**
```python
# Feature: offroad-semantic-segmentation, Property 13: Mean IoU Calculation
@given(per_class_iou=st.lists(st.floats(min_value=0.0, max_value=1.0),
                               min_size=10, max_size=10))
@settings(max_examples=100)
def test_mean_iou_is_arithmetic_mean(per_class_iou):
    """For any set of per-class IoU scores, mean should be their average."""
    iou_calc = IoUCalculator(num_classes=10)
    iou_calc.per_class_iou = per_class_iou
    mean_iou = iou_calc.compute_mean()
    expected_mean = sum(per_class_iou) / len(per_class_iou)
    assert abs(mean_iou - expected_mean) < 1e-6
```

4. **Property 20: Model Checkpoint Round-Trip**
```python
# Feature: offroad-semantic-segmentation, Property 20: Model Checkpoint Round-Trip
@given(input_image=st.arrays(dtype=np.float32, shape=(1, 3, 256, 256),
                              elements=st.floats(min_value=0.0, max_value=1.0)))
@settings(max_examples=100)
def test_checkpoint_roundtrip_preserves_predictions(input_image, tmp_path):
    """For any model, save→load should preserve predictions."""
    model = create_model(num_classes=10)
    model.eval()
    
    # Get prediction before save
    with torch.no_grad():
        pred_before = model(torch.tensor(input_image))
    
    # Save and load
    checkpoint_path = tmp_path / "test_checkpoint.pth"
    save_checkpoint(model, checkpoint_path)
    loaded_model = load_checkpoint(checkpoint_path)
    loaded_model.eval()
    
    # Get prediction after load
    with torch.no_grad():
        pred_after = loaded_model(torch.tensor(input_image))
    
    # Predictions should be identical
    assert torch.allclose(pred_before, pred_after, atol=1e-6)
```

5. **Property 29: Reproducibility with Random Seed**
```python
# Feature: offroad-semantic-segmentation, Property 29: Reproducibility with Random Seed
@given(seed=st.integers(min_value=0, max_value=10000))
@settings(max_examples=100)
def test_reproducibility_with_seed(seed, tmp_path):
    """For any seed, two training runs should produce identical results."""
    config = TrainingConfig(
        num_epochs=2,
        batch_size=4,
        random_seed=seed,
        output_dir=str(tmp_path)
    )
    
    # First training run
    set_random_seed(seed)
    trainer1 = create_trainer(config)
    history1 = trainer1.train()
    
    # Second training run with same seed
    set_random_seed(seed)
    trainer2 = create_trainer(config)
    history2 = trainer2.train()
    
    # Metrics should be identical
    assert history1['train_loss'] == history2['train_loss']
    assert history1['val_loss'] == history2['val_loss']
```

### Test Organization

```
tests/
├── unit/
│   ├── test_dataset.py
│   ├── test_model.py
│   ├── test_training.py
│   ├── test_evaluation.py
│   └── test_reporting.py
├── property/
│   ├── test_dataset_properties.py
│   ├── test_training_properties.py
│   ├── test_evaluation_properties.py
│   └── test_checkpoint_properties.py
├── integration/
│   ├── test_train_pipeline.py
│   └── test_eval_pipeline.py
└── conftest.py  # Shared fixtures
```

### Test Data

**Fixtures**:
- Small synthetic dataset (10 images) for fast testing
- Known ground truth for validation
- Corrupted files for error handling tests
- Edge case samples (all one class, etc.)

**Test Data Generation**:
```python
@pytest.fixture
def sample_dataset(tmp_path):
    """Creates a small test dataset."""
    # Generate 10 random images and masks
    # Save to tmp_path
    # Return paths
    pass
```

### Coverage Goals

- **Line Coverage**: Minimum 80%
- **Branch Coverage**: Minimum 70%
- **Critical Paths**: 100% (checkpoint save/load, IoU calculation, training loop)

### Continuous Testing

- Run unit tests on every commit
- Run property tests nightly (due to longer execution time)
- Run integration tests before releases

### Test Execution

```bash
# Run all unit tests
pytest tests/unit/ -v

# Run property tests with coverage
pytest tests/property/ -v --hypothesis-show-statistics

# Run specific property test with more examples
pytest tests/property/test_checkpoint_properties.py::test_checkpoint_roundtrip -v --hypothesis-seed=42

# Run all tests with coverage report
pytest tests/ --cov=src --cov-report=html
```

This dual testing approach ensures both concrete correctness (unit tests) and general correctness across the input space (property tests), providing comprehensive validation of the semantic segmentation system.
