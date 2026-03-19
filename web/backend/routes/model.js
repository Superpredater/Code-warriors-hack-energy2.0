const express = require('express');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// Predict single image
router.post('/predict', async (req, res) => {
  try {
    const { filename } = req.body;

    if (!filename) {
      return res.status(400).json({
        error: 'Filename is required'
      });
    }

    const imagePath = path.join(process.env.UPLOAD_DIR || './uploads', filename);
    
    if (!fs.existsSync(imagePath)) {
      return res.status(404).json({
        error: 'Image file not found'
      });
    }

    const resultId = uuidv4();
    const resultDir = path.join(process.env.RESULTS_DIR || './results', resultId);
    fs.mkdirSync(resultDir, { recursive: true });

    // Call Python inference script
    const pythonScript = path.join(__dirname, '../../../predict.py');
    const modelPath = process.env.MODEL_PATH || '../../outputs/best_model.pth';

    const pythonProcess = spawn(process.env.PYTHON_PATH || 'python', [
      pythonScript,
      '--image', imagePath,
      '--checkpoint', modelPath,
      '--output', resultDir
    ]);

    let stdout = '';
    let stderr = '';

    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        console.error('Python script error:', stderr);
        return res.status(500).json({
          error: 'Prediction failed',
          details: stderr
        });
      }

      // Read results
      const resultFile = path.join(resultDir, 'result.json');
      
      if (!fs.existsSync(resultFile)) {
        return res.status(500).json({
          error: 'Result file not found'
        });
      }

      const result = JSON.parse(fs.readFileSync(resultFile, 'utf8'));

      res.json({
        success: true,
        resultId: resultId,
        prediction: {
          ...result,
          visualizationPath: `/results/${resultId}/visualization.png`,
          maskPath: `/results/${resultId}/mask.png`
        }
      });
    });

  } catch (error) {
    console.error('Prediction error:', error);
    res.status(500).json({
      error: error.message
    });
  }
});

// Get model info
router.get('/info', (req, res) => {
  try {
    const modelPath = process.env.MODEL_PATH || '../../outputs/best_model.pth';
    const modelExists = fs.existsSync(modelPath);

    if (!modelExists) {
      return res.status(404).json({
        error: 'Model not found',
        path: modelPath
      });
    }

    const stats = fs.statSync(modelPath);

    res.json({
      success: true,
      model: {
        path: modelPath,
        exists: true,
        size: stats.size,
        modified: stats.mtime,
        classes: [
          { id: 0, name: 'Trees', color: '#008000' },
          { id: 1, name: 'Bushes', color: '#00FF00' },
          { id: 2, name: 'Grass', color: '#7CFC00' },
          { id: 3, name: 'Rocks', color: '#808080' },
          { id: 4, name: 'Sky', color: '#87CEEB' },
          { id: 5, name: 'Sand', color: '#F4A460' },
          { id: 6, name: 'Dirt', color: '#8B4513' },
          { id: 7, name: 'Gravel', color: '#A9A9A9' },
          { id: 8, name: 'Road', color: '#404040' },
          { id: 9, name: 'Background', color: '#000000' }
        ]
      }
    });
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

// Get training history
router.get('/history', (req, res) => {
  try {
    const historyPath = path.join(__dirname, '../../../outputs/training_history.json');
    
    if (!fs.existsSync(historyPath)) {
      return res.status(404).json({
        error: 'Training history not found'
      });
    }

    const history = JSON.parse(fs.readFileSync(historyPath, 'utf8'));

    res.json({
      success: true,
      history: history
    });
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

module.exports = router;
