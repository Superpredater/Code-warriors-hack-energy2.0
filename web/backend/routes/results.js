const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Get result by ID
router.get('/:resultId', (req, res) => {
  try {
    const { resultId } = req.params;
    const resultDir = path.join(process.env.RESULTS_DIR || './results', resultId);

    if (!fs.existsSync(resultDir)) {
      return res.status(404).json({
        error: 'Result not found'
      });
    }

    const resultFile = path.join(resultDir, 'result.json');
    
    if (!fs.existsSync(resultFile)) {
      return res.status(404).json({
        error: 'Result data not found'
      });
    }

    const result = JSON.parse(fs.readFileSync(resultFile, 'utf8'));

    res.json({
      success: true,
      resultId: resultId,
      result: {
        ...result,
        visualizationPath: `/results/${resultId}/visualization.png`,
        maskPath: `/results/${resultId}/mask.png`
      }
    });
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

// List all results
router.get('/', (req, res) => {
  try {
    const resultsDir = process.env.RESULTS_DIR || './results';

    if (!fs.existsSync(resultsDir)) {
      return res.json({
        success: true,
        results: []
      });
    }

    const results = fs.readdirSync(resultsDir)
      .filter(item => {
        const itemPath = path.join(resultsDir, item);
        return fs.statSync(itemPath).isDirectory();
      })
      .map(resultId => {
        const resultFile = path.join(resultsDir, resultId, 'result.json');
        
        if (!fs.existsSync(resultFile)) {
          return null;
        }

        const result = JSON.parse(fs.readFileSync(resultFile, 'utf8'));
        const stats = fs.statSync(resultFile);

        return {
          resultId: resultId,
          timestamp: stats.mtime,
          ...result
        };
      })
      .filter(item => item !== null)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
      success: true,
      count: results.length,
      results: results
    });
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

// Delete result
router.delete('/:resultId', (req, res) => {
  try {
    const { resultId } = req.params;
    const resultDir = path.join(process.env.RESULTS_DIR || './results', resultId);

    if (!fs.existsSync(resultDir)) {
      return res.status(404).json({
        error: 'Result not found'
      });
    }

    // Delete directory recursively
    fs.rmSync(resultDir, { recursive: true, force: true });

    res.json({
      success: true,
      message: 'Result deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

module.exports = router;
