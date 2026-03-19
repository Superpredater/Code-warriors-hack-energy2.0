"""Single image prediction script for web interface.

Usage:
    python predict.py --image path/to/image.png --checkpoint model.pth --output results/
"""

import argparse
import torch
import json
from pathlib import Path
from PIL import Image
import numpy as np
import matplotlib.pyplot as plt

from src.model import create_model
from src.evaluator import load_checkpoint
from src.utils import get_device, colorize_mask, CLASS_NAMES


def predict_image(image_path: str, checkpoint_path: str, output_dir: str):
    """Predict segmentation for a single image.
    
    Args:
        image_path: Path to input image
        checkpoint_path: Path to model checkpoint
        output_dir: Directory to save results
    """
    # Setup
    device = get_device()
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)
    
    # Load model
    model = create_model(num_classes=10)
    model = load_checkpoint(checkpoint_path, model, device)
    model.eval()
    
    # Load and preprocess image
    image = Image.open(image_path).convert('RGB')
    original_size = image.size
    
    # Resize to model input size
    image_resized = image.resize((256, 256))
    image_tensor = torch.from_numpy(np.array(image_resized)).permute(2, 0, 1).float() / 255.0
    image_tensor = image_tensor.unsqueeze(0).to(device)
    
    # Predict
    with torch.no_grad():
        output = model(image_tensor)
        prediction = torch.argmax(output, dim=1).squeeze().cpu().numpy()
    
    # Resize prediction back to original size
    prediction_resized = Image.fromarray(prediction.astype(np.uint8))
    prediction_resized = prediction_resized.resize(original_size, Image.NEAREST)
    prediction_final = np.array(prediction_resized)
    
    # Compute class distribution
    unique, counts = np.unique(prediction_final, return_counts=True)
    total_pixels = prediction_final.size
    class_distribution = {}
    
    for class_id, count in zip(unique, counts):
        if class_id < len(CLASS_NAMES):
            class_distribution[CLASS_NAMES[class_id]] = {
                'pixels': int(count),
                'percentage': float(count / total_pixels * 100)
            }
    
    # Save mask
    mask_path = output_path / 'mask.png'
    Image.fromarray(prediction_final).save(mask_path)
    
    # Create visualization
    fig, axes = plt.subplots(1, 3, figsize=(15, 5))
    
    # Original image
    axes[0].imshow(image)
    axes[0].set_title('Original Image')
    axes[0].axis('off')
    
    # Segmentation mask
    colored_mask = colorize_mask(prediction_final)
    axes[1].imshow(colored_mask)
    axes[1].set_title('Segmentation Mask')
    axes[1].axis('off')
    
    # Overlay
    overlay = np.array(image).astype(float) * 0.5 + colored_mask.astype(float) * 0.5
    overlay = overlay.astype(np.uint8)
    axes[2].imshow(overlay)
    axes[2].set_title('Overlay')
    axes[2].axis('off')
    
    plt.tight_layout()
    viz_path = output_path / 'visualization.png'
    plt.savefig(viz_path, dpi=150, bbox_inches='tight')
    plt.close()
    
    # Save results as JSON
    result = {
        'image': {
            'path': str(image_path),
            'size': original_size
        },
        'prediction': {
            'shape': prediction_final.shape,
            'classes_found': len(unique)
        },
        'class_distribution': class_distribution,
        'files': {
            'mask': str(mask_path.name),
            'visualization': str(viz_path.name)
        }
    }
    
    result_path = output_path / 'result.json'
    with open(result_path, 'w') as f:
        json.dump(result, f, indent=2)
    
    print(f"Prediction complete. Results saved to {output_dir}")
    return result


def main():
    parser = argparse.ArgumentParser(description='Predict segmentation for single image')
    parser.add_argument('--image', type=str, required=True, help='Path to input image')
    parser.add_argument('--checkpoint', type=str, required=True, help='Path to model checkpoint')
    parser.add_argument('--output', type=str, required=True, help='Output directory')
    
    args = parser.parse_args()
    
    try:
        result = predict_image(args.image, args.checkpoint, args.output)
        print(json.dumps(result, indent=2))
        return 0
    except Exception as e:
        print(f"Error: {str(e)}", file=sys.stderr)
        return 1


if __name__ == '__main__':
    import sys
    sys.exit(main())
