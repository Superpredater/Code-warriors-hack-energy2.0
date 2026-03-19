@echo off
REM Setup script for Windows environment

echo Creating conda environment...
conda create -n desert-seg python=3.9 -y

echo Activating environment...
call conda activate desert-seg

echo Installing dependencies...
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu118
pip install numpy Pillow matplotlib tqdm

echo.
echo Environment setup complete!
echo.
echo To activate the environment, run:
echo   conda activate desert-seg
echo.
echo To train the model, run:
echo   python train.py --data_dir data --output_dir outputs
echo.
