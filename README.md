# Offroad Semantic Segmentation

A semantic segmentation system for desert environment images from Duality AI's Falcon platform.

> **New here?** Start with **[START_HERE.md](START_HERE.md)** for a guided introduction!

## Overview

This project implements a U-Net based semantic segmentation model that classifies each pixel into one of 10 semantic classes:
- Trees, Bushes, Grass, Rocks, Sky, Sand, Dirt, Gravel, Road, Background

## Quick Start

### 1. Setup Environment

**Windows:**
```bash
# Run the setup script
setup_env.bat
```

**Manual setup (all platforms):**
```bash
# Create conda environment
conda create -n desert-seg python=3.9 -y
conda activate desert-seg

# Install dependencies
pip install -r requirements.txt
```

**Verify setup:**
```bash
python verify_setup.py
```

### 2. Prepare Dataset

Place your dataset in the following structure:
```
data/
├── train/
│   ├── images/
│   └── masks/
├── val/
│   ├── images/
│   └── masks/
└── test/
    ├── images/
    └── masks/ (optional)
```

### 3. Train Model

```bash
python train.py --data_dir data --output_dir outputs --epochs 50 --batch_size 8
```

### 4. Evaluate Model

```bash
python test.py --checkpoint outputs/best_model.pth --test_dir data/test --output_dir results
```

## Project Structure

```
.
├── src/
│   ├── dataset.py          # Dataset loading and preprocessing
│   ├── model.py            # U-Net model architecture
│   ├── trainer.py          # Training pipeline
│   ├── evaluator.py        # Evaluation pipeline
│   ├── metrics.py          # IoU calculator
│   ├── reporter.py         # Performance reporting
│   └── utils.py            # Utility functions
├── train.py                # Training script
├── test.py                 # Evaluation script
├── requirements.txt        # Python dependencies
└── README.md              # This file
```

## Specification Documents

This implementation follows a formal specification:

- **[Requirements](.kiro/specs/offroad-semantic-segmentation/requirements.md)** - Functional requirements and acceptance criteria
- **[Design](.kiro/specs/offroad-semantic-segmentation/design.md)** - Architecture, components, and correctness properties
- **[Tasks](.kiro/specs/offroad-semantic-segmentation/tasks.md)** - Implementation task breakdown

## Key Features

- U-Net architecture with skip connections
- Class-weighted loss for handling imbalance
- Early stopping to prevent overfitting
- Comprehensive performance reporting with visualizations
- Failure case analysis
- GPU/CPU support with automatic fallback
- Reproducible training with random seeds

## Configuration

Training hyperparameters can be configured via command-line arguments:

```bash
python train.py \
  --data_dir data \
  --output_dir outputs \
  --epochs 50 \
  --batch_size 8 \
  --learning_rate 0.001 \
  --early_stopping_patience 10 \
  --seed 42
```

## Web Interface

A full-stack web application is available for easy image upload and visualization:

```bash
# Start backend (Terminal 1)
cd web/backend
npm install
npm start

# Start frontend (Terminal 2)
cd web/frontend
npm install
npm start
```

Then open http://localhost:3000 in your browser.

Features:
- 🖼️ Drag & drop image upload
- 🎨 Real-time segmentation
- 📊 Interactive visualizations
- 📜 Prediction history
- 📈 Training curves

See [web/README.md](web/README.md) for detailed setup instructions.

## Output

### Training Outputs
- `best_model.pth` - Best model checkpoint
- `checkpoint_epoch_N.pth` - Periodic checkpoints
- `training_history.json` - Training metrics
- `training_curves.png` - Loss and IoU plots

### Evaluation Outputs
- `evaluation_results.json` - Test metrics
- `report.txt` - Comprehensive performance report
- `per_class_iou.png` - Per-class IoU bar chart
- `failure_cases/` - Visualizations of worst predictions

## License

MIT

---

## Documentation

This implementation follows a formal specification:

- **[HACKATHON_GUIDE.md](HACKATHON_GUIDE.md)** - Quick reference for the hackathon
- **[IMPLEMENTATION.md](IMPLEMENTATION.md)** - Detailed implementation guide with spec mapping
- **[Requirements](.kiro/specs/offroad-semantic-segmentation/requirements.md)** - Functional requirements
- **[Design](.kiro/specs/offroad-semantic-segmentation/design.md)** - Architecture and design
- **[Tasks](.kiro/specs/offroad-semantic-segmentation/tasks.md)** - Implementation tasks
