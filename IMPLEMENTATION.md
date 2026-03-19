# Implementation Guide

This document provides a clear interface between the implementation and the formal specification documents.

## Specification Documents

This implementation is based on a formal specification with three key documents:

### 1. [Requirements Document](.kiro/specs/offroad-semantic-segmentation/requirements.md)

Defines 10 functional requirements with acceptance criteria:

- **Requirement 1**: Dataset Management - Loading and preprocessing images/masks
- **Requirement 2**: Model Training - Training pipeline with validation
- **Requirement 3**: Model Evaluation - Testing on unseen data
- **Requirement 4**: Performance Reporting - Metrics and visualizations
- **Requirement 5**: Model Persistence - Checkpoint save/load
- **Requirement 6**: Environment Configuration - Setup and dependencies
- **Requirement 7**: Training Script Interface - CLI for training
- **Requirement 8**: Testing Script Interface - CLI for evaluation
- **Requirement 9**: Class Balance Handling - Weighted loss
- **Requirement 10**: Reproducibility - Random seed support

### 2. [Design Document](.kiro/specs/offroad-semantic-segmentation/design.md)

Specifies the architecture and implementation approach:

- **System Architecture**: Modular pipeline with 5 main components
- **Component Interfaces**: Detailed API specifications
- **Data Models**: Class labels, checkpoint format, training history
- **Correctness Properties**: 29 formal properties for validation
- **Error Handling**: Comprehensive error handling strategy
- **Testing Strategy**: Unit tests and property-based tests

### 3. [Tasks Document](.kiro/specs/offroad-semantic-segmentation/tasks.md)

Breaks down implementation into actionable tasks with sub-tasks.

## Implementation Mapping

### Requirements → Implementation

| Requirement | Implementation Files | Key Functions/Classes |
|-------------|---------------------|----------------------|
| Req 1: Dataset Management | `src/dataset.py` | `DesertDataset`, `create_dataloaders()` |
| Req 2: Model Training | `src/trainer.py` | `Trainer`, `train_epoch()`, `validate()` |
| Req 3: Model Evaluation | `src/evaluator.py` | `Evaluator`, `evaluate()` |
| Req 4: Performance Reporting | `src/reporter.py` | `PerformanceReporter`, `generate_report()` |
| Req 5: Model Persistence | `src/utils.py`, `src/trainer.py` | `save_checkpoint()`, `load_checkpoint()` |
| Req 6: Environment Config | `requirements.txt`, `setup_env.bat` | - |
| Req 7: Training Script | `train.py` | `main()` |
| Req 8: Testing Script | `test.py` | `main()` |
| Req 9: Class Balance | `src/metrics.py` | `compute_class_weights()` |
| Req 10: Reproducibility | `src/utils.py` | `set_random_seed()` |

### Design Components → Implementation

| Design Component | Implementation File | Class/Module |
|------------------|---------------------|--------------|
| Dataset_Loader | `src/dataset.py` | `DesertDataset` |
| Segmentation_Model | `src/model.py` | `UNet`, `create_model()` |
| Training_Pipeline | `src/trainer.py` | `Trainer` |
| Evaluation_Pipeline | `src/evaluator.py` | `Evaluator` |
| IoU_Calculator | `src/metrics.py` | `IoUCalculator` |
| Performance_Reporter | `src/reporter.py` | `PerformanceReporter` |

### Correctness Properties

The design document defines 29 correctness properties. Key properties implemented:

- **Property 2**: Mask validation (values 0-9) - `DesertDataset.validate_mask()`
- **Property 4**: Image normalization - `DesertDataset` transforms
- **Property 6**: Validation after each epoch - `Trainer.train()`
- **Property 8**: Early stopping - `Trainer.train()` with patience counter
- **Property 13**: Mean IoU calculation - `IoUCalculator.compute()`
- **Property 20**: Checkpoint round-trip - `save_checkpoint()` + `load_checkpoint()`
- **Property 29**: Reproducibility - `set_random_seed()`

## File Structure

```
.
├── README.md                    # Quick start guide
├── IMPLEMENTATION.md            # This file - links to specs
├── requirements.txt             # Python dependencies
├── setup_env.bat               # Windows environment setup
├── train.py                    # Training CLI script
├── test.py                     # Evaluation CLI script
├── src/
│   ├── __init__.py
│   ├── dataset.py              # Dataset loading (Req 1)
│   ├── model.py                # U-Net architecture (Design)
│   ├── trainer.py              # Training pipeline (Req 2)
│   ├── evaluator.py            # Evaluation pipeline (Req 3)
│   ├── metrics.py              # IoU calculation (Req 9)
│   ├── reporter.py             # Performance reporting (Req 4)
│   └── utils.py                # Utilities (Req 5, 10)
└── .kiro/specs/offroad-semantic-segmentation/
    ├── requirements.md         # Formal requirements
    ├── design.md              # Architecture & design
    └── tasks.md               # Implementation tasks
```

## Usage Examples

### Training (Requirement 7)

```bash
# Basic training
python train.py --data_dir data --output_dir outputs

# With custom hyperparameters
python train.py \
  --data_dir data \
  --output_dir outputs \
  --epochs 50 \
  --batch_size 8 \
  --learning_rate 0.001 \
  --seed 42
```

### Evaluation (Requirement 8)

```bash
# Evaluate on test set
python test.py \
  --checkpoint outputs/best_model.pth \
  --test_dir data/test \
  --output_dir results
```

## Acceptance Criteria Validation

Each requirement has acceptance criteria that can be validated:

### Requirement 1: Dataset Management

- ✅ AC 1.1: Loads RGB images from train/val/test directories
- ✅ AC 1.2: Loads corresponding segmentation masks
- ✅ AC 1.3: Validates mask values are 0-9
- ✅ AC 1.4: Logs errors and skips corrupted files
- ✅ AC 1.5: Normalizes RGB images to [0, 1]
- ✅ AC 1.6: Maintains train/val/test splits

### Requirement 2: Model Training

- ✅ AC 2.1: Trains model on training dataset
- ✅ AC 2.2: Validates after each epoch
- ✅ AC 2.3: Saves checkpoints at intervals
- ✅ AC 2.4: Implements early stopping
- ✅ AC 2.5: Logs training metrics (loss, IoU)
- ✅ AC 2.6: Supports configurable hyperparameters
- ✅ AC 2.7: Uses GPU when available

### Requirement 3: Model Evaluation

- ✅ AC 3.1: Loads model from checkpoint
- ✅ AC 3.2: Generates predictions for all test images
- ✅ AC 3.3: Computes per-class IoU
- ✅ AC 3.4: Computes mean IoU
- ✅ AC 3.5: Calculates test loss
- ✅ AC 3.6: Handles test sets without ground truth

### Requirement 4: Performance Reporting

- ✅ AC 4.1: Reports mean IoU
- ✅ AC 4.2: Reports per-class IoU
- ✅ AC 4.3: Creates training/validation loss curves
- ✅ AC 4.4: Creates IoU progression plots
- ✅ AC 4.5: Identifies 3+ failure cases
- ✅ AC 4.6: Visualizes input/GT/prediction comparisons
- ✅ AC 4.7: Documents model config and hyperparameters

## Output Files

### Training Outputs (Requirement 7.3)

```
outputs/
├── best_model.pth              # Best model checkpoint
├── final_model.pth             # Final model checkpoint
├── checkpoint_epoch_5.pth      # Periodic checkpoints
├── checkpoint_epoch_10.pth
├── training_history.json       # Training metrics
└── log.txt                     # Training logs
```

### Evaluation Outputs (Requirement 8.3)

```
results/
├── evaluation_results.json     # Test metrics
├── report.txt                  # Text report
├── training_curves.png         # Loss/IoU plots
├── per_class_iou.png          # Bar chart
├── failure_cases/
│   ├── case_001.png           # Worst predictions
│   ├── case_002.png
│   └── case_003.png
└── log.txt                     # Evaluation logs
```

## Class Labels

The system segments images into 10 semantic classes:

| ID | Class Name | Color |
|----|-----------|-------|
| 0 | Trees | Green |
| 1 | Bushes | Light Green |
| 2 | Grass | Lawn Green |
| 3 | Rocks | Gray |
| 4 | Sky | Sky Blue |
| 5 | Sand | Sandy Brown |
| 6 | Dirt | Saddle Brown |
| 7 | Gravel | Dark Gray |
| 8 | Road | Dark Gray |
| 9 | Background | Black |

## Verification

To verify the implementation meets the specification:

1. **Check Requirements**: Review each acceptance criterion in `requirements.md`
2. **Validate Design**: Ensure components match interfaces in `design.md`
3. **Test Properties**: Run tests for correctness properties
4. **Review Tasks**: Confirm all tasks in `tasks.md` are completed

## Next Steps

1. Download the Duality AI dataset
2. Run `setup_env.bat` to create the environment
3. Train the model using `train.py`
4. Evaluate using `test.py`
5. Review the generated reports
6. Iterate on hyperparameters to improve IoU score

## Support

For questions about:
- **Requirements**: See `.kiro/specs/offroad-semantic-segmentation/requirements.md`
- **Architecture**: See `.kiro/specs/offroad-semantic-segmentation/design.md`
- **Implementation**: See `.kiro/specs/offroad-semantic-segmentation/tasks.md`
- **Usage**: See `README.md`
