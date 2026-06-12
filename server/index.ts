import express from 'express';
import cors from 'cors';
import { runOptimization, getOptimizationStatus } from './mt5Runner.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Start optimization
app.post('/api/optimize', async (req, res) => {
  try {
    const { eaPath, parameters } = req.body;
    
    if (!eaPath || !parameters) {
      return res.status(400).json({ error: 'Missing eaPath or parameters' });
    }

    const jobId = await runOptimization(eaPath, parameters);
    res.json({ jobId, status: 'started' });
  } catch (error: any) {
    console.error('Failed to start optimization:', error);
    res.status(500).json({ error: error.message || 'Failed to start optimization' });
  }
});

// Get status
app.get('/api/status/:jobId', (req, res) => {
  const { jobId } = req.params;
  const status = getOptimizationStatus(jobId);
  
  if (!status) {
    return res.status(404).json({ error: 'Job not found' });
  }

  res.json(status);
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
