// ============================================================
// BLAST — Bug Reporting & GitHub Issues Integration
// ============================================================
// POST /raise  — Creates a GitHub Issue for a failed test
// GET  /list   — Fetches open GitHub Issues labeled "bug"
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
// POST /raise — Create a GitHub Issue for a failed test
// -------------------------------------------------------
router.post('/raise', async (req, res) => {
  try {
    const { testName, errorMessage, screenshotUrl, runId } = req.body;

    if (!testName) {
      return res.status(400).json({
        success: false,
        error: 'testName is required'
      });
    }

    console.log(`[Bugs] Raising GitHub issue for failed test: ${testName}`);

    const timestamp = new Date().toISOString();
    const issueBody = `## ❌ Automated Test Failure Report

| Field | Value |
|-------|-------|
| **Test Name** | \`${testName}\` |
| **Error Message** | \`${errorMessage || 'N/A'}\` |
| **Timestamp** | ${timestamp} |
| **Run ID** | ${runId || 'N/A'} |
| **Screenshot** | ${screenshotUrl ? `[View Screenshot](${screenshotUrl})` : 'N/A'} |

---

*This issue was automatically created by the BLAST Test Orchestrator.*`;

    const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/issues`;

    const response = await axios.post(
      url,
      {
        title: `❌ FAILED: ${testName}`,
        body: issueBody,
        labels: ['bug', 'automated-test-failure']
      },
      { headers: githubHeaders }
    );

    console.log(`[Bugs] Issue #${response.data.number} created`);

    res.json({
      success: true,
      issueNumber: response.data.number,
      issueUrl: response.data.html_url
    });
  } catch (error) {
    console.error('[Bugs] Error:', error.response?.data?.message || error.message);
    res.status(500).json({
      success: false,
      error: error.response?.data?.message || error.message
    });
  }
});

// -------------------------------------------------------
// GET /list — Fetch open GitHub Issues with label "bug"
// -------------------------------------------------------
router.get('/list', async (req, res) => {
  try {
    console.log('[Bugs] Fetching open bug issues...');

    const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/issues?labels=bug&state=open&per_page=30`;

    const response = await axios.get(url, { headers: githubHeaders });

    const bugs = response.data.map(issue => ({
      id: issue.id,
      title: issue.title,
      state: issue.state,
      createdAt: issue.created_at,
      url: issue.html_url
    }));

    console.log(`[Bugs] Retrieved ${bugs.length} open bugs`);

    res.json({
      success: true,
      bugs
    });
  } catch (error) {
    console.error('[Bugs] Error:', error.response?.data?.message || error.message);
    res.status(500).json({
      success: false,
      error: error.response?.data?.message || error.message
    });
  }
});

module.exports = router;
