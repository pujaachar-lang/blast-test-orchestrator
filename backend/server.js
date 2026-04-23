// ============================================================
// BLAST Test Orchestrator — Main Server
// ============================================================
// This is the central Express server that mounts all BLAST layer routes:
//   /api/generate  →  B (Blueprint) + L (Link) layers
//   /api/pipeline  →  T (Trigger) layer
//   /api/bugs      →  Bug reporting & GitHub Issues integration
// ============================================================

require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors')


const generateRoutes = require('./routes/generate');
const pipelineRoutes = require('./routes/pipeline');
const bugsRoutes = require('./routes/bugs');

const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware ---
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// --- Route Mounting ---
app.use('/api/generate', generateRoutes);   // B (Blueprint) + L (Link)
app.use('/api/pipeline', pipelineRoutes);   // T (Trigger)
app.use('/api/bugs', bugsRoutes);           // Bug reporting

// --- Health Check ---
app.get('/', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'BLAST Test Orchestrator',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    layers: {
      B: 'Blueprint  — Gherkin generation',
      L: 'Link       — Step definition generation',
      A: 'Architect  — conftest.py + pytest.ini',
      S: 'Stylize    — Playwright locators & assertions',
      T: 'Trigger    — GitHub Actions pipeline'
    }
  });
});

// --- Error Handling Middleware ---
app.use((err, req, res, next) => {
  console.error('[BLAST Error]', err.message);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`\n🚀 BLAST Test Orchestrator running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/`);
  console.log(`   API routes:`);
  console.log(`     POST /api/generate/feature   (B — Blueprint)`);
  console.log(`     POST /api/generate/steps     (L — Link)`);
  console.log(`     POST /api/pipeline/trigger   (T — Trigger)`);
  console.log(`     GET  /api/pipeline/runs`);
  console.log(`     POST /api/bugs/raise`);
  console.log(`     GET  /api/bugs/list\n`);
});
