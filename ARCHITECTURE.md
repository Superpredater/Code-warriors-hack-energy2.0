# System Architecture

This document provides a visual overview of the semantic segmentation system.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Interface                           │
├─────────────────────────────────────────────────────────────────┤
│  train.py                              test.py                   │
│  - Parse CLI args                      - Parse CLI args          │
│  - Setup environment                   - Load checkpoint         │
│  - Create dataloaders                  - Run evaluation          │
│  - Train model                         - Generate report         │
└─────────────────────────────────────────────────────────────────┘
                    │                              │
                    ▼                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Core Components                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │
│  │   Dataset    │    │    Model     │    │   Metrics    │      │
│  │   Loader     │───▶│   (U-Net)    │───▶│ (IoU Calc)   │      │
│  └──────────────┘    └──────────────┘    └──────────────┘      │
│         │                    │                    │              │
│         ▼                    ▼                    ▼              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │
│  │ Preprocessor │    │   Trainer    │    │   Reporter   │      │
│  │ - Normalize  │    │ - Train loop │    │ - Visualize  │      │
│  │ - Resize     │    │ - Validate   │    │ - Analyze    │      │
│  │ - Validate   │    │ - Checkpoint │    │ - Report     │      │
│  └──────────────┘    └──────────────┘    └──────────────┘      │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         Data Layer                               │
├─────────────────────────────────────────────────────────────────┤
│  Input: RGB Images + Segmentation Masks                         │
│  Output: Trained Model + Performance Reports                     │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### Training Pipeline

```
┌──────────┐
│  Images  │
│  Masks   │
└────┬─────┘
     │
     ▼
┌─────────────────┐
│ Dataset Loader  │
│ - Load images   │
│ - Validate      │
│ - Normalize     │
└────┬────────────┘
     │
     ▼
┌─────────────────┐
│  Data Loader    │
│ - Batch         │
│ - Shuffle       │
└────┬────────────┘
     │
     ▼
┌─────────────────┐
│   U-Net Model   │
│ - Forward pass  │
│ - Predictions   │
└────┬────────────┘
     │
     ▼
┌─────────────────┐
│  Loss Function  │
│ - CrossEntropy  │
│ - Class weights │
└────┬────────────┘
     │
     ▼
┌─────────────────┐
│   Optimizer     │
│ - Backward pass │
│ - Update weights│
└────┬────────────┘
     │
     ▼
┌─────────────────┐
│  Validation     │
│ - Compute IoU   │
│ - Check early   │
│   stopping      │
└────┬────────────┘
     │
     ▼
┌─────────────────┐
│  Checkpoint     │
│ - Save best     │
│ - Save periodic │
└─────────────────┘
```

### Evaluation Pipeline

```
┌──────────┐
│Test Images│
└────┬─────┘
     │
     ▼
┌─────────────────┐
│ Dataset Loader  │
└────┬────────────┘
     │
     ▼
┌─────────────────┐
│ Load Checkpoint │
│ - Model weights │
│ - Config        │
└────┬────────────┘
     │
     ▼
┌─────────────────┐
│   Inference     │
│ - Generate preds│
└────┬────────────┘
     │
     ▼
┌─────────────────┐
│ Compute Metrics │
│ - Mean IoU      │
│ - Per-class IoU │
└────┬────────────┘
     │
     ▼
┌─────────────────┐
│ Generate Report │
│ - Text report   │
│ - Visualizations│
│ - Failure cases │
└─────────────────┘
```

## Component Details

### Dataset Loader (`src/dataset.py`)

**Responsibilities:**
- Load RGB images and segmentation masks
- Validate mask values (0-9)
- Apply preprocessing (resize, normalize)
- Handle missing/corrupted files
- Create PyTorch DataLoaders

**Key Classes:**
- `DesertDataset`: PyTorch Dataset implementation
- `create_dataloaders()`: Factory function

### Model (`src/model.py`)

**Architecture: U-Net**

```
Input (3, 256, 256)
    │
    ▼
┌─────────────┐
│  Encoder    │
│  - Conv 64  │
│  - Pool     │
│  - Conv 128 │
│  - Pool     │
│  - Conv 256 │
│  - Pool     │
│  - Conv 512 │
│  - Pool     │
└─────┬───────┘
      │
      ▼
┌─────────────┐
│ Bottleneck  │
│ - Conv 1024 │
└─────┬───────┘
      │
      ▼
┌─────────────┐
│  Decoder    │
│  - Upconv   │◄─── Skip connections
│  - Conv 512 │     from encoder
│  - Upconv   │
│  - Conv 256 │
│  - Upconv   │
│  - Conv 128 │
│  - Upconv   │
│  - Conv 64  │
└─────┬───────┘
      │
      ▼
Output (10, 256, 256)
```

**Key Classes:**
- `UNet`: Main model class
- `DoubleConv`: Reusable conv block
- `create_model()`: Factory function

### Trainer (`src/trainer.py`)

**Responsibilities:**
- Orchestrate training loop
- Validate after each epoch
- Implement early stopping
- Save checkpoints
- Log metrics

**Key Classes:**
- `Trainer`: Main training class
- `TrainingConfig`: Configuration dataclass

### Evaluator (`src/evaluator.py`)

**Responsibilities:**
- Load trained model
- Generate predictions
- Compute metrics
- Handle test sets without ground truth

**Key Classes:**
- `Evaluator`: Main evaluation class
- `load_checkpoint()`: Checkpoint loading

### Metrics (`src/metrics.py`)

**Responsibilities:**
- Compute IoU scores
- Handle class imbalance
- Calculate class weights

**Key Classes:**
- `IoUCalculator`: IoU computation
- `compute_class_weights()`: Weight calculation

### Reporter (`src/reporter.py`)

**Responsibilities:**
- Generate text reports
- Create visualizations
- Identify failure cases
- Save results

**Key Classes:**
- `PerformanceReporter`: Main reporting class

## File Organization

```
project/
│
├── Interface Layer (CLI)
│   ├── train.py              # Training entry point
│   ├── test.py               # Evaluation entry point
│   └── verify_setup.py       # Setup verification
│
├── Core Layer (Implementation)
│   └── src/
│       ├── dataset.py        # Data loading
│       ├── model.py          # Model architecture
│       ├── trainer.py        # Training logic
│       ├── evaluator.py      # Evaluation logic
│       ├── metrics.py        # Metric computation
│       ├── reporter.py       # Report generation
│       └── utils.py          # Utilities
│
├── Configuration Layer
│   ├── requirements.txt      # Dependencies
│   └── setup_env.bat        # Environment setup
│
├── Documentation Layer
│   ├── README.md            # Quick start
│   ├── HACKATHON_GUIDE.md   # Hackathon reference
│   ├── IMPLEMENTATION.md    # Implementation guide
│   └── ARCHITECTURE.md      # This file
│
└── Specification Layer
    └── .kiro/specs/offroad-semantic-segmentation/
        ├── requirements.md   # Formal requirements
        ├── design.md        # Architecture design
        └── tasks.md         # Implementation tasks
```

## Design Patterns

### Factory Pattern
- `create_model()`: Creates model instances
- `create_dataloaders()`: Creates data loaders

### Strategy Pattern
- Different loss functions can be swapped
- Different optimizers can be used

### Observer Pattern
- Training metrics logged each epoch
- Callbacks for checkpointing

### Template Method Pattern
- `Trainer.train()`: Defines training skeleton
- `train_epoch()` and `validate()`: Specific implementations

## Key Design Decisions

### 1. Modular Architecture
- Each component has single responsibility
- Easy to test and modify independently
- Clear interfaces between components

### 2. Configuration via CLI
- All hyperparameters configurable
- No hardcoded values
- Easy to run experiments

### 3. Comprehensive Logging
- All operations logged
- Easy to debug issues
- Reproducible results

### 4. Graceful Error Handling
- Corrupted files skipped
- Clear error messages
- Non-zero exit codes on failure

### 5. GPU/CPU Flexibility
- Automatic device detection
- Fallback to CPU if no GPU
- Warning messages for user

## Performance Considerations

### Memory Optimization
- Batch processing for large datasets
- Gradient accumulation possible
- Checkpoint saving to disk

### Speed Optimization
- GPU acceleration when available
- Multi-worker data loading
- Efficient tensor operations

### Scalability
- Configurable batch size
- Configurable image size
- Checkpoint resume capability

## Testing Strategy

### Unit Tests
- Individual component testing
- Mock data for fast tests
- Edge case validation

### Integration Tests
- End-to-end pipeline testing
- Real data validation
- Performance benchmarking

### Property-Based Tests
- Universal property validation
- Random input generation
- Comprehensive coverage

See [Design Document](.kiro/specs/offroad-semantic-segmentation/design.md) for detailed testing specifications.
