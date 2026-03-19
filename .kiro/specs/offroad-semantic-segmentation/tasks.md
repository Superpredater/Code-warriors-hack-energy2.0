# Implementation Plan: Offroad Semantic Segmentation

## Overview

This implementation plan breaks down the semantic segmentation system into discrete coding tasks. The system uses PyTorch to implement a U-Net architecture for pixel-wise classification of desert environment images into 10 semantic classes. The implementation follows a modular pipeline architecture with dataset loading, model training, evaluation, and reporting components.

## Tasks

- [ ] 1. Set up project structure and dependencies
  - Create directory structure: `src/`, `tests/`, `scripts/`, `outputs/`, `data/`
  - Create `requirements.txt` with PyTorch, torchvision, numpy, matplotlib, PIL, pytest, hypothesis
  - Create `src/__init__.py` and module files: `dataset.py`, `model.py`, `training.py`, `evaluation.py`, `reporting.py`, `utils.py`
  - Define class names and colors constants in `src/utils.py`
  - _Requirements: 6.1, 6.2, 6.3_

- [ ] 2. Implement dataset loading and preprocessing
  - [ ] 2.1 Create DesertDataset class
    - Implement `__init__`, `__getitem__`, `__len__` methods
    - Add image and mask file discovery logic
    - Implement mask validation to check values are in [0-9]
    - Add error handling for corrupted/missing files with logging
    - _Requirements: 1.1, 1.2, 1.3, 1.4_
  
  - [ ]* 2.2 Write property test for mask validation
    - **Property 2: Mask Validation**
    - **Validates: Requirements 1.3**
  
  - [ ] 2.3 Implement preprocessing transforms
    - Create transform pipeline: Resize to 256x256, ToTensor, Normalize to [0,1]
    - Implement `create_dataloaders` function for train/val/test splits
    - _Requirements: 1.5, 1.6_
  
  - [ ]* 2.4 Write property test for image normalization
    - **Property 4: Image Normalization**
    - **Validates: Requirements 1.5**
  
  - [ ]* 2.5 Write unit tests for dataset loading
    - Test loading single image-mask pair
    - Test handling of corrupted files
    - Test split preservation
    - _Requirements: 1.1, 1.2, 1.4, 1.6_

- [ ] 3. Implement U-Net model architecture
  - [ ] 3.1 Create UNet class with encoder-decoder structure
    - Implement encoder blocks: 4 downsampling stages [64, 128, 256, 512] channels
    - Implement bottleneck: 2 conv layers
    - Implement decoder blocks: 4 upsampling stages with skip connections
    - Implement output layer: 1x1 conv to 10 channels
    - Use ReLU activation and BatchNorm2d
    - _Requirements: 2.1_
  
  - [ ] 3.2 Create model factory function
    - Implement `create_model` function with num_classes parameter
    - Add device placement logic (GPU if available, else CPU with warning)
    - _Requirements: 2.7, 6.4_
  
  - [ ]* 3.3 Write unit tests for model architecture
    - Test forward pass with known input shape
    - Test output shape is (B, 10, H, W)
    - Test GPU/CPU device placement
    - _Requirements: 2.1, 2.7_

- [ ] 4. Checkpoint - Ensure basic data loading and model creation work
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement IoU calculation
  - [ ] 5.1 Create IoUCalculator class
    - Implement `__init__`, `reset`, `update`, `compute` methods
    - Implement per-class IoU computation with intersection/union tracking
    - Handle division by zero for classes not present in batch
    - Implement mean IoU calculation as average of valid per-class IoUs
    - _Requirements: 3.3, 3.4, 9.4_
  
  - [ ]* 5.2 Write property test for mean IoU calculation
    - **Property 13: Mean IoU Calculation**
    - **Validates: Requirements 3.4**
  
  - [ ]* 5.3 Write unit tests for IoU calculator
    - Test perfect match (IoU = 1.0)
    - Test no overlap (IoU = 0.0)
    - Test partial overlap with known result
    - Test handling of absent classes
    - _Requirements: 3.3, 3.4_

- [ ] 6. Implement training pipeline
  - [ ] 6.1 Create TrainingConfig dataclass
    - Define configuration fields: num_epochs, learning_rate, batch_size, early_stopping_patience, checkpoint_interval, random_seed, output_dir
    - _Requirements: 2.6, 10.1_
  
  - [ ] 6.2 Implement class weight computation
    - Create function to compute class frequencies from training dataset
    - Compute inverse frequency weights normalized to sum to num_classes
    - Log class distribution and weights
    - _Requirements: 9.1, 9.2, 9.3_
  
  - [ ] 6.3 Create Trainer class
    - Implement `__init__` with model, dataloaders, criterion, optimizer, device, config
    - Set up CrossEntropyLoss with class weights
    - Set up Adam optimizer with configured learning rate
    - Initialize training history tracking
    - _Requirements: 2.1, 2.6_
  
  - [ ] 6.4 Implement training epoch logic
    - Implement `train_epoch` method with forward pass, loss computation, backprop
    - Track and return epoch loss and IoU metrics
    - Display progress with current epoch, loss, IoU
    - _Requirements: 2.1, 2.5, 7.5_
  
  - [ ] 6.5 Implement validation logic
    - Implement `validate` method with no_grad evaluation
    - Compute validation loss and IoU using IoUCalculator
    - Return validation metrics
    - _Requirements: 2.2, 2.5_
  
  - [ ] 6.6 Implement checkpoint saving
    - Implement `save_checkpoint` method with model state, optimizer state, config, metadata
    - Save checkpoints at regular intervals based on checkpoint_interval
    - Save best model based on highest validation IoU
    - Include PyTorch version, CUDA availability, timestamp in metadata
    - _Requirements: 2.3, 5.1, 5.2, 5.5, 10.4_
  
  - [ ]* 6.7 Write property test for checkpoint round-trip
    - **Property 20: Model Checkpoint Round-Trip**
    - **Validates: Requirements 5.4**
  
  - [ ] 6.8 Implement early stopping logic
    - Track validation loss history
    - Stop training if no improvement for early_stopping_patience epochs
    - _Requirements: 2.4_
  
  - [ ] 6.9 Implement main training loop
    - Implement `train` method orchestrating epochs, validation, checkpointing, early stopping
    - Set random seed for reproducibility
    - Save training history to JSON file
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 10.1, 10.2_
  
  - [ ]* 6.10 Write property test for reproducibility
    - **Property 29: Reproducibility with Random Seed**
    - **Validates: Requirements 10.2**
  
  - [ ]* 6.11 Write unit tests for training pipeline
    - Test validation after each epoch
    - Test checkpoint saving at intervals
    - Test early stopping trigger
    - Test class weight computation
    - _Requirements: 2.2, 2.3, 2.4, 9.1, 9.2_

- [ ] 7. Checkpoint - Ensure training pipeline works end-to-end
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 8. Implement evaluation pipeline
  - [ ] 8.1 Create checkpoint loading function
    - Implement `load_checkpoint` function to restore model state from file
    - Validate checkpoint file exists and is valid
    - Handle loading errors gracefully with descriptive messages
    - _Requirements: 3.1, 5.3_
  
  - [ ] 8.2 Create Evaluator class
    - Implement `__init__` with model, test_loader, device, num_classes
    - Implement `predict` method for single image prediction
    - _Requirements: 3.1, 3.2_
  
  - [ ] 8.3 Implement evaluation logic
    - Implement `evaluate` method to generate predictions for all test images
    - Compute mean IoU and per-class IoU using IoUCalculator
    - Compute test loss if ground truth available
    - Handle test sets without ground truth (predictions only, no metrics)
    - Return dictionary with mean_iou, per_class_iou, test_loss, predictions, ground_truth
    - _Requirements: 3.2, 3.3, 3.4, 3.5, 3.6_
  
  - [ ]* 8.4 Write property test for complete test predictions
    - **Property 11: Complete Test Predictions**
    - **Validates: Requirements 3.2**
  
  - [ ]* 8.5 Write unit tests for evaluation pipeline
    - Test checkpoint loading
    - Test prediction generation
    - Test evaluation with ground truth
    - Test evaluation without ground truth
    - _Requirements: 3.1, 3.2, 3.6_

- [ ] 9. Implement performance reporting
  - [ ] 9.1 Create PerformanceReporter class
    - Implement `__init__` with output_dir and class_names
    - Create output directory structure
    - _Requirements: 4.1_
  
  - [ ] 9.2 Implement training curve visualization
    - Implement `plot_training_curves` method for loss and IoU over epochs
    - Create dual-axis plots for training and validation curves
    - Save as training_curves.png
    - _Requirements: 4.3, 4.4_
  
  - [ ] 9.3 Implement per-class IoU visualization
    - Implement `plot_per_class_iou` method with bar chart
    - Label bars with class names
    - Save as per_class_iou.png
    - _Requirements: 4.2_
  
  - [ ] 9.4 Implement failure case identification
    - Implement `identify_failure_cases` method to find samples with lowest IoU
    - Compute per-sample IoU scores
    - Return indices of worst N samples (default 3)
    - _Requirements: 4.5_
  
  - [ ] 9.5 Implement failure case visualization
    - Implement `visualize_failure_case` method with three-panel layout
    - Display input image, ground truth mask (color-coded), predicted mask (color-coded)
    - Add IoU score annotation
    - Save as failure_case_001.png, etc.
    - _Requirements: 4.6_
  
  - [ ] 9.6 Implement comprehensive report generation
    - Implement `generate_report` method to create report.txt
    - Include mean IoU, per-class IoU with class names, test loss
    - Document model architecture, hyperparameters, training config, random seed
    - Include environment metadata (PyTorch version, hardware)
    - Call visualization methods for curves, per-class IoU, failure cases
    - _Requirements: 4.1, 4.2, 4.7, 10.3, 10.4_
  
  - [ ]* 9.7 Write unit tests for reporting
    - Test training curve plotting
    - Test per-class IoU plotting
    - Test failure case identification
    - Test report generation
    - _Requirements: 4.1, 4.3, 4.4, 4.5_

- [ ] 10. Create command-line training script
  - [ ] 10.1 Create train.py script
    - Implement argument parser for dataset_path, output_dir, learning_rate, batch_size, num_epochs, random_seed
    - Validate arguments and check dataset path exists
    - Create output directory if not exists
    - _Requirements: 7.1, 7.2_
  
  - [ ] 10.2 Wire training pipeline in train.py
    - Load dataset using create_dataloaders
    - Create model using create_model
    - Compute class weights
    - Create Trainer instance with configuration
    - Execute training
    - Save final checkpoint and training history
    - _Requirements: 7.1, 7.3_
  
  - [ ] 10.3 Add error handling to train.py
    - Wrap main logic in try-except block
    - Log descriptive error messages for common failures
    - Exit with non-zero status code on error
    - Display training progress during execution
    - _Requirements: 7.4, 7.5_
  
  - [ ]* 10.4 Write integration test for train.py
    - Test successful training run with small dataset
    - Test error handling for invalid arguments
    - Test output file creation
    - _Requirements: 7.2, 7.3, 7.4_

- [ ] 11. Create command-line testing script
  - [ ] 11.1 Create test.py script
    - Implement argument parser for checkpoint_path, test_data_path, output_dir
    - Validate arguments and check paths exist
    - Create output directory if not exists
    - _Requirements: 8.1, 8.2_
  
  - [ ] 11.2 Wire evaluation pipeline in test.py
    - Load model from checkpoint using load_checkpoint
    - Load test dataset using create_dataloaders
    - Create Evaluator instance
    - Execute evaluation
    - Save evaluation results to JSON
    - _Requirements: 8.1, 8.3_
  
  - [ ] 11.3 Wire reporting in test.py
    - Create PerformanceReporter instance
    - Generate comprehensive report with metrics and visualizations
    - Display final metrics (mean IoU) to console
    - _Requirements: 8.3, 8.5_
  
  - [ ] 11.4 Add error handling to test.py
    - Wrap main logic in try-except block
    - Log descriptive error messages for common failures
    - Exit with non-zero status code on error
    - Display evaluation progress during execution
    - _Requirements: 8.4, 8.5_
  
  - [ ]* 11.5 Write integration test for test.py
    - Test successful evaluation run
    - Test error handling for invalid checkpoint
    - Test output file creation
    - _Requirements: 8.2, 8.3, 8.4_

- [ ] 12. Create utility functions and helpers
  - [ ] 12.1 Implement random seed setting
    - Create `set_random_seed` function to set seeds for Python, NumPy, PyTorch
    - Set deterministic behavior for CUDA operations
    - _Requirements: 10.1, 10.2_
  
  - [ ] 12.2 Implement device selection utility
    - Create `get_device` function to check CUDA availability
    - Log warning if GPU not available and falling back to CPU
    - _Requirements: 2.7, 6.4_
  
  - [ ] 12.3 Implement dependency verification
    - Create function to check all required packages are installed
    - Log missing dependencies with installation instructions
    - _Requirements: 6.5_
  
  - [ ] 12.4 Create color mapping utilities
    - Implement function to convert class indices to RGB colors for visualization
    - Implement function to create color legend for segmentation masks
    - _Requirements: 4.6_

- [ ] 13. Create documentation and setup files
  - [ ] 13.1 Create requirements.txt
    - List all Python dependencies with version constraints
    - Include: torch>=2.0.0, torchvision, numpy, matplotlib, Pillow, pytest, hypothesis
    - _Requirements: 6.1_
  
  - [ ] 13.2 Create README.md
    - Document installation steps for Conda/Miniconda environment
    - Document usage examples for train.py and test.py
    - Document expected dataset structure
    - Document output file descriptions
    - _Requirements: 6.2, 6.3_
  
  - [ ] 13.3 Create example configuration file
    - Create example_config.py with sample hyperparameters
    - Document each hyperparameter's purpose and valid range
    - _Requirements: 2.6_

- [ ] 14. Final checkpoint - End-to-end validation
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- The implementation uses PyTorch as the deep learning framework
- Property tests validate universal correctness properties across many random inputs
- Unit tests validate specific examples and edge cases
- Checkpoints ensure incremental validation at key milestones
- The system prioritizes modularity and clear separation of concerns
- All scripts include comprehensive error handling and user feedback
