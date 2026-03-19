# Web Interface Guide

Complete guide for using the web-based semantic segmentation interface.

## Overview

The web interface provides an easy-to-use graphical interface for:
- Uploading desert environment images
- Running semantic segmentation predictions
- Viewing and analyzing results
- Managing prediction history
- Monitoring model performance

## Quick Start

### Windows

```bash
# One-time setup
cd web
setup.bat

# Start application
start.bat
```

### Manual Start

```bash
# Terminal 1: Backend
cd web/backend
npm install
npm start

# Terminal 2: Frontend
cd web/frontend
npm install
npm start
```

Then open http://localhost:3000

## Interface Overview

### 1. Upload Page

**Purpose:** Upload images for segmentation

**Features:**
- Drag & drop image upload
- Click to browse files
- Image preview before upload
- File validation (PNG, JPG, JPEG only)
- Size limit: 10MB

**How to Use:**
1. Drag an image onto the upload area OR click to browse
2. Preview your image
3. Click "Upload & Predict"
4. Wait for processing (2-5 seconds)
5. Automatically redirected to results

**Supported Formats:**
- PNG (.png)
- JPEG (.jpg, .jpeg)
- Maximum size: 10MB

### 2. Results Page

**Purpose:** View segmentation results

**Displays:**
- **Visualization Panel:**
  - Original image
  - Segmentation mask (colored by class)
  - Overlay (50% original + 50% mask)

- **Class Distribution:**
  - Interactive pie chart
  - Detailed statistics table
  - Pixel counts and percentages

- **Image Information:**
  - Image dimensions
  - Number of classes detected
  - Result ID

- **Download Options:**
  - Download visualization
  - Download mask

**How to Use:**
1. View the three-panel visualization
2. Check class distribution chart
3. Review detailed statistics
4. Download results if needed
5. Click "New Prediction" to upload another image

### 3. History Page

**Purpose:** Browse previous predictions

**Features:**
- Grid view of all results
- Thumbnail previews
- Timestamp for each prediction
- Quick view and delete actions

**How to Use:**
1. Browse prediction thumbnails
2. Click "View" to see full results
3. Click "Delete" to remove unwanted results
4. Empty state shown when no history

### 4. Model Info Page

**Purpose:** View model details and training metrics

**Displays:**
- **Model Details:**
  - Architecture (U-Net)
  - Model size
  - Last modified date
  - Number of classes

- **Semantic Classes:**
  - All 10 classes with colors
  - Class IDs

- **Training Curves** (if available):
  - Training and validation loss
  - Training and validation IoU
  - Epoch-by-epoch progression

- **Training Summary:**
  - Total epochs
  - Final losses
  - Best validation IoU

**How to Use:**
1. Check model status
2. Review class definitions
3. Analyze training performance
4. Identify potential overfitting

## Workflow Examples

### Basic Workflow

```
1. Upload → 2. View Results → 3. Download
```

1. Go to Upload page
2. Upload desert image
3. Wait for prediction
4. View results automatically
5. Download if needed

### Batch Processing Workflow

```
1. Upload → 2. View → 3. History → Repeat
```

1. Upload first image
2. View and analyze results
3. Go back to Upload
4. Upload next image
5. Check History to compare all results

### Analysis Workflow

```
1. Upload → 2. Results → 3. Model Info → 4. Compare
```

1. Upload test image
2. Analyze class distribution
3. Check model training curves
4. Understand model behavior

## Understanding Results

### Visualization Panels

**Original Image (Left):**
- Your uploaded image
- No modifications

**Segmentation Mask (Middle):**
- Each pixel colored by predicted class
- 10 distinct colors for 10 classes
- Pure segmentation output

**Overlay (Right):**
- 50% original + 50% mask
- Shows segmentation in context
- Easier to verify accuracy

### Class Distribution

**Pie Chart:**
- Visual representation of class percentages
- Hover for exact values
- Colors match segmentation mask

**Statistics Table:**
- Class name
- Pixel count
- Percentage of total image

**Interpretation:**
- High percentage = dominant class
- Multiple classes = diverse scene
- Missing classes = not detected in image

### Quality Indicators

**Good Segmentation:**
- Clear class boundaries
- Consistent regions
- Logical class assignments
- High confidence in dominant classes

**Poor Segmentation:**
- Noisy/speckled mask
- Illogical class assignments
- Fragmented regions
- May need model retraining

## Tips and Best Practices

### Image Upload

✅ **Do:**
- Use clear, well-lit images
- Upload desert environment images
- Keep file size under 10MB
- Use standard formats (PNG, JPG)

❌ **Don't:**
- Upload non-desert images (results may be poor)
- Use extremely low resolution images
- Upload corrupted files
- Exceed size limits

### Result Analysis

✅ **Do:**
- Compare multiple predictions
- Check class distribution makes sense
- Download results for records
- Review training curves periodically

❌ **Don't:**
- Trust results blindly
- Ignore obvious errors
- Delete all history (keep for comparison)

### Performance

✅ **Do:**
- Close unused browser tabs
- Clear old results periodically
- Use modern browsers
- Ensure stable internet connection

❌ **Don't:**
- Upload extremely large images
- Run multiple predictions simultaneously
- Keep hundreds of results

## Troubleshooting

### Upload Issues

**"No file uploaded"**
- Ensure you selected a file
- Check file format (PNG, JPG, JPEG only)
- Verify file isn't corrupted

**"File size too large"**
- Reduce image size
- Maximum: 10MB
- Use image compression tools

**"Only image files allowed"**
- Check file extension
- Ensure it's actually an image
- Try converting to PNG or JPG

### Prediction Issues

**"Prediction failed"**
- Check backend is running
- Verify model file exists
- Check backend logs for errors

**Takes too long**
- Large images take longer
- Check system resources
- Ensure Python environment is active

**Poor results**
- Model may need retraining
- Image may be outside training domain
- Check if image is actually a desert scene

### Display Issues

**Images not loading**
- Check browser console for errors
- Verify backend is serving files
- Clear browser cache

**Charts not showing**
- Ensure training history exists
- Check browser JavaScript is enabled
- Try refreshing page

**Layout broken**
- Try different browser
- Clear cache and reload
- Check browser zoom level

### Connection Issues

**"Cannot connect to backend"**
- Ensure backend is running on port 5000
- Check firewall settings
- Verify .env configuration

**"Network error"**
- Check internet connection
- Restart backend server
- Check proxy settings

## Keyboard Shortcuts

- `Ctrl + Click` on upload area: Open file browser
- `Esc`: Close modals/dialogs
- `F5`: Refresh page
- `Ctrl + R`: Reload page

## Browser Compatibility

**Fully Supported:**
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Limited Support:**
- Older browsers may have issues
- IE not supported

## Performance Tips

### For Faster Predictions

1. Use smaller images (resize before upload)
2. Close other applications
3. Ensure GPU is available (if using)
4. Use wired internet connection

### For Better Experience

1. Use Chrome or Firefox
2. Enable hardware acceleration
3. Close unused tabs
4. Clear browser cache periodically

## Security Notes

- All processing happens on your server
- Images are stored temporarily
- No data sent to external services
- Delete results to free space

## Advanced Features

### API Access

You can also use the API directly:

```bash
# Upload image
curl -X POST http://localhost:5000/api/upload/image \
  -F "image=@path/to/image.png"

# Predict
curl -X POST http://localhost:5000/api/model/predict \
  -H "Content-Type: application/json" \
  -d '{"filename": "uploaded-filename.png"}'
```

See [web/README.md](web/README.md) for full API documentation.

### Custom Configuration

Edit `web/backend/.env` to customize:
- Port numbers
- File size limits
- Storage locations
- Python path

## Getting Help

1. Check this guide
2. Review [web/README.md](web/README.md)
3. Check browser console for errors
4. Review backend logs
5. Refer to main documentation

## Next Steps

After using the web interface:
1. Analyze your results
2. Compare multiple predictions
3. Review model training curves
4. Consider retraining if needed
5. Document your findings

## Summary

The web interface provides an intuitive way to:
- ✅ Upload images easily
- ✅ Get instant predictions
- ✅ Visualize results clearly
- ✅ Manage prediction history
- ✅ Monitor model performance

Perfect for demos, testing, and quick analysis!
