// ============================================================
// BLAST Layer: T (Trigger)
// ============================================================
// POST /trigger  — Triggers GitHub Actions workflow via REST API
// GET  /runs     — Fetches the last 10 workflow runs
// ============================================================

const express = require('express');
const router = express.Router();
const axios = require('axios');

// GitHub API configuration from environment
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_OWNER = process.env.GITHUB_OWNER;
const GITHUB_REPO = process.env.GITHUB_REPO;

// Common headers for GitHub API calls
const githubHeaders = {
  'Authorization': `Bearer ${GITHUB_TOKEN}`,
  'Accept': 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28'
};

// -------------------------------------------------------
// POST /trigger — T (Trigger) Layer
// Dispatches the run-tests.yml GitHub Actions workflow
// -------------------------------------------------------
router.post('/trigger', async (req, res) => {
  try {
    console.log('[T — Trigger] Dispatching GitHub Actions workflow...');

    const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/actions/workflows/run-tests.yml/dispatches`;

    await axios.post(url, { ref: 'main' }, { headers: githubHeaders });

    console.log('[T — Trigger] Workflow dispatched successfully');

    res.json({
      success: true,
      message: `Workflow run-tests.yml triggered on ${GITHUB_OWNER}/${GITHUB_REPO} (branch: main)`
    });
  } catch (error) {
    console.error('[T — Trigger] Error:', error.response?.data?.message || error.message);
    res.status(500).json({
      success: false,
      error: error.response?.data?.message || error.message
    });
  }
});

// -------------------------------------------------------
// GET /runs — Fetch last 10 workflow runs
// -------------------------------------------------------
router.get('/runs', async (req, res) => {
  try {
    console.log('[T — Trigger] Fetching workflow runs...');

    const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/actions/runs?per_page=10`;

    const response = await axios.get(url, { headers: githubHeaders });

    const runs = response.data.workflow_runs.map(run => ({
      id: run.id,
      name: run.name,
      status: run.status,
      conclusion: run.conclusion,
      createdAt: run.created_at,
      url: run.html_url
    }));

    console.log(`[T — Trigger] Retrieved ${runs.length} workflow runs`);

    res.json({
      success: true,
      runs
    });
  } catch (error) {
    console.error('[T — Trigger] Error:', error.response?.data?.message || error.message);
    res.status(500).json({
      success: false,
      error: error.response?.data?.message || error.message
    });
  }
});

module.exports = router;
