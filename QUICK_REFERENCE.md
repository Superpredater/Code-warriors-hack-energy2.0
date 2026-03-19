# Quick Reference Card

## Essential Commands

### Setup
```bash
# Windows
setup_env.bat

# Manual
conda create -n desert-seg python=3.9 -y
conda activate desert-seg
pip install -r requirements.txt

# Verify
python verify_setup.py
```

### Training
```bash
# Basic
python train.py --data_dir data --output_dir outputs

# With options
python train.py \
  --data_dir data \
  --output_dir outputs \
  --epochs 50 \
  --batch_size 8 \
  --learning_rate 0.001 \
  --seed 42
```

### Evaluation
```bash
# Basic
python test.py \
  --checkpoint outputs/best_model.pth \
  --test_dir data/test \
  --output_dir results
```

## File Locations

### Input
- Dataset: `data/train/`, `data/val/`, `data/test/`
- Images: `data/*/images/*.png`
- Masks: `data/*/masks/*.png`

### Output
- Checkpoints: `outputs/*.pth`
- Training history: `outputs/training_history.json`
- Logs: `outputs/log.txt`
- Results: `results/report.txt`, `results/*.png`
- Failure cases: `results/failure_cases/*.png`

## Key Parameters

| Parameter | Default | Description |
|-----------|---------|-------------|
| `--data_dir` | - | Root data directory (required) |
| `--output_dir` | outputs | Output directory |
| `--epochs` | 50 | Number of training epochs |
| `--batch_size` | 8 | Batch size |
| `--learning_rate` | 0.001 | Learning rate |
| `--image_size` | 256 | Image size (HxW) |
| `--seed` | 42 | Random seed |
| `--early_stopping_patience` | 10 | Early stopping patience |
| `--checkpoint_interval` | 5 | Save checkpoint every N epochs |

## Class Labels

| ID | Class | Color |
|----|-------|-------|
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

## Common Issues

### Out of Memory
```bash
python train.py --data_dir data --output_dir outputs --batch_size 4
```

### Slow Training
```bash
python train.py --data_dir data --output_dir outputs --image_size 128
```

### Low IoU
- Train longer: `--epochs 100`
- Try different LR: `--learning_rate 0.0001`
- Check logs for overfitting

## Documentation

| Document | Purpose |
|----------|---------|
| [README.md](README.md) | Quick start |
| [HACKATHON_GUIDE.md](HACKATHON_GUIDE.md) | Hackathon tips |
| [IMPLEMENTATION.md](IMPLEMENTATION.md) | Technical details |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System design |
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | Complete overview |

## Specification

| Document | Content |
|----------|---------|
| [requirements.md](.kiro/specs/offroad-semantic-segmentation/requirements.md) | 10 requirements |
| [design.md](.kiro/specs/offroad-semantic-segmentation/design.md) | Architecture + 29 properties |
| [tasks.md](.kiro/specs/offroad-semantic-segmentation/tasks.md) | Implementation tasks |

## Workflow

```
1. Setup → verify_setup.py
2. Download dataset → data/
3. Train → train.py
4. Evaluate → test.py
5. Review → results/
6. Iterate → adjust parameters
```

## Support

- Discord: https://discord.com/invite/dualityfalconcommunity
- Dataset: https://falcon.duality.ai/secure/documentation/hackathon-segmentation-desert
