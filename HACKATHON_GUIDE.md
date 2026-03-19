# Duality AI Hackathon Quick Reference

This guide helps you quickly get started with the semantic segmentation challenge.

## Hackathon Requirements

### Deliverables
1. ✅ Trained semantic segmentation model (weights, scripts, configs)
2. ✅ Performance evaluation report (IoU score, loss graphs, failure analysis)
3. ✅ README with reproduction instructions

### Judging Criteria (100 points)
- **Model Performance (IoU Score)**: 80 points
- **Performance Report Clarity**: 20 points

## Quick Start (5 Steps)

### Step 1: Setup Environment

```bash
# Run the setup script
setup_env.bat

# Or manually:
conda create -n desert-seg python=3.9 -y
conda activate desert-seg
pip install -r requirements.txt
```

### Step 2: Download Dataset

1. Create free account at https://falcon.duality.ai/auth/sign-up
2. Download dataset from https://falcon.duality.ai/secure/documentation/hackathon-segmentation-desert
3. Extract to `data/` folder

Expected structure:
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
    └── masks/
```

### Step 3: Train Model

```bash
python train.py --data_dir data --output_dir outputs --epochs 50 --batch_size 8
```

Training will:
- Compute class weights for imbalanced data
- Train U-Net model with validation
- Save checkpoints every 5 epochs
- Save best model based on validation IoU
- Generate training curves

### Step 4: Evaluate Model

```bash
python test.py --checkpoint outputs/best_model.pth --test_dir data/test --output_dir results
```

Evaluation will:
- Load best model
- Generate predictions on test set
- Compute IoU scores (mean and per-class)
- Identify failure cases
- Create comprehensive report

### Step 5: Review Results

Check `results/` folder for:
- `report.txt` - Performance metrics and configuration
- `evaluation_results.json` - Metrics in JSON format
- `training_curves.png` - Loss and IoU over epochs
- `per_class_iou.png` - Bar chart of per-class performance
- `failure_cases/` - Visualizations of worst predictions

## Improving Your Score

### Hyperparameter Tuning

```bash
# Try different learning rates
python train.py --data_dir data --output_dir outputs_lr1e4 --learning_rate 0.0001

# Try larger batch size (if you have GPU memory)
python train.py --data_dir data --output_dir outputs_bs16 --batch_size 16

# Train longer
python train.py --data_dir data --output_dir outputs_100ep --epochs 100
```

### Key Hyperparameters

| Parameter | Default | Try |
|-----------|---------|-----|
| `--learning_rate` | 0.001 | 0.0001, 0.0005, 0.002 |
| `--batch_size` | 8 | 4, 16, 32 (if GPU allows) |
| `--epochs` | 50 | 100, 150 |
| `--image_size` | 256 | 512 (better quality, slower) |
| `--early_stopping_patience` | 10 | 15, 20 |

### Tips for Better Performance

1. **Monitor Training**: Watch for overfitting (val loss increases while train loss decreases)
2. **Check Class Balance**: Review class weights in logs - adjust if needed
3. **Analyze Failures**: Look at failure cases to understand model weaknesses
4. **Try Different Seeds**: Run with different `--seed` values and ensemble

## Submission Checklist

### Required Files

- [ ] `best_model.pth` - Your trained model
- [ ] `train.py` - Training script
- [ ] `test.py` - Evaluation script
- [ ] `requirements.txt` - Dependencies
- [ ] `src/` - Source code folder
- [ ] `README.md` - Instructions to run
- [ ] `report.txt` or PDF - Performance report

### Report Contents (20 points)

Your report should include:

1. **Methodology** (Page 2)
   - Model architecture (U-Net)
   - Training approach
   - Hyperparameters used
   - Any modifications made

2. **Results & Metrics** (Pages 3-4)
   - Mean IoU score (most important!)
   - Per-class IoU scores
   - Training/validation curves
   - Confusion matrix (optional)

3. **Challenges & Solutions** (Pages 5-6)
   - Issues faced (e.g., class imbalance, overfitting)
   - How you solved them
   - What worked and what didn't

4. **Conclusion** (Page 7)
   - Final thoughts
   - Potential improvements
   - Lessons learned

## Understanding the Output

### IoU Score (Intersection over Union)

- **Range**: 0.0 to 1.0
- **Good Score**: > 0.5
- **Great Score**: > 0.7
- **Excellent Score**: > 0.8

IoU measures how well your predictions overlap with ground truth:
```
IoU = (Predicted ∩ Ground Truth) / (Predicted ∪ Ground Truth)
```

### Per-Class IoU

Some classes are harder than others:
- **Easy**: Sky, Sand (large uniform regions)
- **Medium**: Trees, Bushes, Grass
- **Hard**: Rocks, Gravel (small, scattered objects)

Focus on improving hard classes for better mean IoU.

### Training Curves

**Good Training**:
- Both train and val loss decrease
- Val loss follows train loss closely
- IoU increases steadily

**Overfitting**:
- Train loss decreases, val loss increases
- Large gap between train and val IoU
- Solution: Early stopping, reduce model complexity

**Underfitting**:
- Both losses plateau at high values
- Low IoU scores
- Solution: Train longer, increase model capacity

## Common Issues

### Out of Memory

```bash
# Reduce batch size
python train.py --data_dir data --output_dir outputs --batch_size 4

# Reduce image size
python train.py --data_dir data --output_dir outputs --image_size 128
```

### Training Too Slow

```bash
# Reduce number of workers
python train.py --data_dir data --output_dir outputs --num_workers 2

# Use smaller image size
python train.py --data_dir data --output_dir outputs --image_size 128
```

### Low IoU Score

1. Train longer (more epochs)
2. Try different learning rate
3. Check if model is overfitting (early stopping too early)
4. Verify data is loaded correctly
5. Check class weights are being applied

## Specification Documents

For detailed technical information:

- **[Requirements](.kiro/specs/offroad-semantic-segmentation/requirements.md)** - What the system should do
- **[Design](.kiro/specs/offroad-semantic-segmentation/design.md)** - How it's architected
- **[Tasks](.kiro/specs/offroad-semantic-segmentation/tasks.md)** - Implementation breakdown
- **[Implementation Guide](IMPLEMENTATION.md)** - Code-to-spec mapping

## Support

- **Discord**: https://discord.com/invite/dualityfalconcommunity
- **Documentation**: Check the spec documents in `.kiro/specs/`
- **Code Issues**: Review `IMPLEMENTATION.md` for component details

## Final Tips

1. **Start Simple**: Get baseline results first, then optimize
2. **Document Everything**: Keep notes on what you try
3. **Save Checkpoints**: Don't lose your best model
4. **Visualize Results**: Use the failure cases to understand errors
5. **Compare Runs**: Keep track of different experiments

Good luck with the hackathon! 🚀
