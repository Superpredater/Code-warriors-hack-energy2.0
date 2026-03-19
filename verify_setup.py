"""Verify that the environment is set up correctly.

Usage:
    python verify_setup.py
"""

import sys


def check_imports():
    """Check that all required packages can be imported."""
    print("Checking package imports...")
    
    packages = {
        'torch': 'PyTorch',
        'torchvision': 'TorchVision',
        'numpy': 'NumPy',
        'PIL': 'Pillow',
        'matplotlib': 'Matplotlib',
        'tqdm': 'tqdm'
    }
    
    failed = []
    
    for package, name in packages.items():
        try:
            __import__(package)
            print(f"  ✓ {name}")
        except ImportError:
            print(f"  ✗ {name} - NOT FOUND")
            failed.append(name)
    
    return len(failed) == 0, failed


def check_cuda():
    """Check CUDA availability."""
    print("\nChecking CUDA...")
    
    try:
        import torch
        if torch.cuda.is_available():
            print(f"  ✓ CUDA available")
            print(f"    GPU: {torch.cuda.get_device_name(0)}")
            print(f"    CUDA version: {torch.version.cuda}")
        else:
            print(f"  ⚠ CUDA not available (will use CPU)")
            print(f"    Training will be slower on CPU")
    except Exception as e:
        print(f"  ✗ Error checking CUDA: {e}")
        return False
    
    return True


def check_model():
    """Check that model can be created."""
    print("\nChecking model creation...")
    
    try:
        from src.model import create_model
        model = create_model(num_classes=10)
        num_params = sum(p.numel() for p in model.parameters())
        print(f"  ✓ Model created successfully")
        print(f"    Parameters: {num_params:,}")
    except Exception as e:
        print(f"  ✗ Error creating model: {e}")
        return False
    
    return True


def check_dataset():
    """Check that dataset class works."""
    print("\nChecking dataset class...")
    
    try:
        from src.dataset import DesertDataset
        print(f"  ✓ Dataset class imported successfully")
    except Exception as e:
        print(f"  ✗ Error importing dataset: {e}")
        return False
    
    return True


def main():
    """Run all verification checks."""
    print("=" * 60)
    print("Environment Verification")
    print("=" * 60)
    
    all_passed = True
    
    # Check imports
    imports_ok, failed = check_imports()
    if not imports_ok:
        print(f"\n❌ Missing packages: {', '.join(failed)}")
        print("\nTo install missing packages:")
        print("  pip install -r requirements.txt")
        all_passed = False
    
    # Check CUDA
    cuda_ok = check_cuda()
    
    # Check model
    if imports_ok:
        model_ok = check_model()
        all_passed = all_passed and model_ok
    
    # Check dataset
    if imports_ok:
        dataset_ok = check_dataset()
        all_passed = all_passed and dataset_ok
    
    # Summary
    print("\n" + "=" * 60)
    if all_passed:
        print("✅ All checks passed! Environment is ready.")
        print("\nNext steps:")
        print("  1. Download the dataset from Duality AI")
        print("  2. Place it in the 'data/' folder")
        print("  3. Run: python train.py --data_dir data --output_dir outputs")
    else:
        print("❌ Some checks failed. Please fix the issues above.")
        return 1
    print("=" * 60)
    
    return 0


if __name__ == '__main__':
    sys.exit(main())
