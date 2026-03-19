# Web Interface for Semantic Segmentation

A full-stack web application for the desert semantic segmentation system with Node.js backend and React.js frontend.

## Features

- 🖼️ **Image Upload**: Drag & drop or click to upload desert images
- 🎨 **Real-time Segmentation**: Get instant pixel-wise classification
- 📊 **Visual Results**: View original, mask, and overlay side-by-side
- 📈 **Class Distribution**: Interactive pie charts and detailed statistics
- 📜 **History**: Browse and manage previous predictions
- 📉 **Model Info**: View training curves and model details
- 💾 **Download Results**: Export visualizations and masks

## Architecture

```
web/
├── backend/              # Node.js Express API
│   ├── server.js        # Main server file
│   ├── routes/          # API routes
│   │   ├── upload.js    # File upload handling
│   │   ├── model.js     # Model prediction
│   │   └── results.js   # Results management
│   └── package.json
│
└── frontend/            # React.js application
    ├── src/
    │   ├── App.js       # Main app component
    │   ├── components/  # React components
    │   │   ├── Upload.js
    │   │   ├── Results.js
    │   │   ├── History.js
    │   │   └── ModelInfo.js
    │   └── index.js
    └── package.json
```

## Prerequisites

- Node.js 16+ and npm
- Python 3.8+ with trained model
- Trained model checkpoint at `outputs/best_model.pth`

## Quick Start

### 1. Setup Backend

```bash
cd web/backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env if needed (optional)
# Default settings should work

# Start backend server
npm start
```

Backend will run on http://localhost:5000

### 2. Setup Frontend

Open a new terminal:

```bash
cd web/frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend will run on http://localhost:3000

### 3. Access Application

Open your browser and navigate to:
```
http://localhost:3000
```

## Environment Variables

### Backend (.env)

```env
PORT=5000                                    # Backend port
PYTHON_PATH=python                           # Python executable path
MODEL_PATH=../../outputs/best_model.pth      # Path to trained model
UPLOAD_DIR=./uploads                         # Upload directory
RESULTS_DIR=./results                        # Results directory
MAX_FILE_SIZE=10485760                       # Max file size (10MB)
```

## API Endpoints

### Upload

- `POST /api/upload/image` - Upload single image
- `POST /api/upload/batch` - Upload multiple images

### Model

- `POST /api/model/predict` - Run prediction on uploaded image
- `GET /api/model/info` - Get model information
- `GET /api/model/history` - Get training history

### Results

- `GET /api/results` - List all results
- `GET /api/results/:resultId` - Get specific result
- `DELETE /api/results/:resultId` - Delete result

### Health

- `GET /api/health` - Health check

## Usage

### Upload and Predict

1. Navigate to the Upload page
2. Drag & drop an image or click to select
3. Click "Upload & Predict"
4. Wait for processing (usually 2-5 seconds)
5. View results automatically

### View Results

Results page shows:
- Original image, segmentation mask, and overlay
- Class distribution pie chart
- Detailed statistics table
- Download options

### Browse History

- View all previous predictions
- Click to view details
- Delete unwanted results

### Model Information

- View model details and status
- See training loss and IoU curves
- Check class definitions

## Development

### Backend Development

```bash
cd web/backend

# Install nodemon for auto-reload
npm install -g nodemon

# Run in development mode
npm run dev
```

### Frontend Development

```bash
cd web/frontend

# Start with hot reload
npm start

# Build for production
npm run build
```

## Production Deployment

### Backend

```bash
cd web/backend

# Install dependencies
npm install --production

# Start server
NODE_ENV=production npm start
```

### Frontend

```bash
cd web/frontend

# Build optimized bundle
npm run build

# Serve with a static server
npx serve -s build -p 3000
```

Or use Nginx/Apache to serve the `build/` directory.

## Troubleshooting

### Backend Issues

**Port already in use:**
```bash
# Change PORT in .env file
PORT=5001
```

**Python not found:**
```bash
# Set correct Python path in .env
PYTHON_PATH=/path/to/python
# or
PYTHON_PATH=python3
```

**Model not found:**
```bash
# Train the model first
cd ../..
python train.py --data_dir data --output_dir outputs

# Or update MODEL_PATH in .env
MODEL_PATH=/absolute/path/to/best_model.pth
```

### Frontend Issues

**Cannot connect to backend:**
- Ensure backend is running on port 5000
- Check proxy setting in `frontend/package.json`

**Build errors:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## File Structure

```
web/
├── backend/
│   ├── server.js              # Express server
│   ├── routes/
│   │   ├── upload.js          # File upload routes
│   │   ├── model.js           # Model prediction routes
│   │   └── results.js         # Results management routes
│   ├── uploads/               # Uploaded images (created automatically)
│   ├── results/               # Prediction results (created automatically)
│   ├── package.json
│   ├── .env.example
│   └── .env                   # Your environment variables
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.js             # Main app
    │   ├── App.css
    │   ├── index.js
    │   ├── index.css
    │   └── components/
    │       ├── Upload.js      # Upload page
    │       ├── Upload.css
    │       ├── Results.js     # Results page
    │       ├── Results.css
    │       ├── History.js     # History page
    │       ├── History.css
    │       ├── ModelInfo.js   # Model info page
    │       └── ModelInfo.css
    ├── package.json
    └── build/                 # Production build (after npm run build)
```

## Technologies Used

### Backend
- Express.js - Web framework
- Multer - File upload handling
- CORS - Cross-origin resource sharing
- dotenv - Environment variables

### Frontend
- React.js - UI framework
- React Router - Navigation
- Axios - HTTP client
- Recharts - Data visualization
- React Dropzone - File upload UI

## Security Considerations

- File type validation (only images)
- File size limits (10MB default)
- Input sanitization
- CORS configuration
- No sensitive data in frontend

## Performance

- Lazy loading for images
- Optimized bundle size
- Efficient state management
- Caching for static assets

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT

## Support

For issues or questions:
1. Check this README
2. Review backend logs
3. Check browser console
4. Refer to main project documentation
