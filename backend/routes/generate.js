const express = require("express");
const router = express.Router();
const Groq = require("groq-sdk");
const fs = require("fs-extra");
const path = require("path");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const TESTS_DIR = path.join(__dirname, "../../tests");

// ─────────────────────────────────────────────────────────────
// B — BLUEPRINT
// POST /api/generate/feature
// ─────────────────────────────────────────────────────────────
router.post("/feature", async (req, res) => {
  const { testCase, moduleName } = req.body;
  if (!testCase) return res.status(400).json({ error: "testCase is required" });

  // Clean module name for folder/file naming
  const module = moduleName || "OrangeHRM";
  const moduleFolder = module.replace(/\s+/g, "_");

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are a QA expert. Output ONLY raw Gherkin text. No markdown, no backticks, no explanation.",
        },
        {
          role: "user",
          content: `Convert this test case into a Gherkin feature file for OrangeHRM (https://opensource-demo.orangehrmlive.com):

${testCase}

Format:
Feature: [title]

  Scenario: [title]
    Given [step]
    When [step]
    Then [step]`,
        },
      ],
    });

    const featureContent = completion.choices[0].message.content;

    // Save to tests/features/{moduleFolder}/generated.feature
    const featureDir = path.join(TESTS_DIR, "features", moduleFolder);
    await fs.ensureDir(featureDir);
    await fs.writeFile(path.join(featureDir, "generated.feature"), featureContent);

    res.json({
      success: true,
      feature: featureContent,
      moduleFolder,
      savedTo: `tests/features/${moduleFolder}/generated.feature`,
    });
  } catch (error) {
    console.error("Feature generation error:", error);
    res.status(500).json({ error: error.message });
  }
});

// ─────────────────────────────────────────────────────────────
// L — LINK
// POST /api/generate/steps
// Generates 2 files:
//   1. step_defs/{moduleFolder}/generated_steps.py
//   2. tests/test_{moduleFolder}.py
// ─────────────────────────────────────────────────────────────
router.post("/steps", async (req, res) => {
  const { featureContent, moduleFolder } = req.body;
  if (!featureContent) return res.status(400).json({ error: "featureContent is required" });

  const module = moduleFolder || "OrangeHRM";

  try {
    // Generate step definitions
    const stepsCompletion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are a QA automation engineer. Output ONLY raw Python code. No markdown, no backticks, no explanation.",
        },
        {
          role: "user",
          content: `Generate pytest-BDD step definitions using Playwright for this Gherkin:

${featureContent}

Rules:
- from playwright.sync_api import Page, expect
- from pytest_bdd import given, when, then, parsers
- Use 'page' fixture from pytest-playwright (do NOT create browser manually)
- OrangeHRM URL: https://opensource-demo.orangehrmlive.com
- Default credentials: username=Admin, password=admin123
- Match each Gherkin step EXACTLY
- Use page.locator(), page.fill(), page.click(), expect()
- No @scenario decorator — just step definitions`,
        },
      ],
    });

    const stepsContent = stepsCompletion.choices[0].message.content;

    // Save step definitions to step_defs/{moduleFolder}/generated_steps.py
    const stepDefsDir = path.join(TESTS_DIR, "step_defs", module);
    await fs.ensureDir(stepDefsDir);
    await fs.writeFile(path.join(stepDefsDir, "generated_steps.py"), stepsContent);

    // Create __init__.py files for proper Python package imports
    await fs.writeFile(path.join(TESTS_DIR, "step_defs", "__init__.py"), "");
    await fs.writeFile(path.join(stepDefsDir, "__init__.py"), "");

    // Generate test file (scenarios() pattern like your MyTE framework)
    const testFileContent = `from pytest_bdd import scenarios
from step_defs.${module}.generated_steps import *

# T — TRIGGER: Link feature file to step definitions
scenarios('../features/${module}/generated.feature')
`;

    // Save test file to tests/test_{module}.py
    const testsDir = path.join(TESTS_DIR, "tests");
    await fs.ensureDir(testsDir);
    await fs.writeFile(path.join(testsDir, `test_${module}.py`), testFileContent);

    // Create __init__.py for tests folder
    await fs.writeFile(path.join(testsDir, "__init__.py"), "");

    res.json({
      success: true,
      steps: stepsContent,
      testFile: testFileContent,
      savedTo: {
        steps: `tests/step_defs/${module}/generated_steps.py`,
        testFile: `tests/tests/test_${module}.py`,
      },
    });
  } catch (error) {
    console.error("Steps generation error:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;