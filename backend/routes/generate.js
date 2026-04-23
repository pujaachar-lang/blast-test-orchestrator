const express = require("express");
const router = express.Router();
const Groq = require("groq-sdk");
const fs = require("fs-extra");
const path = require("path");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const TESTS_DIR = path.join(__dirname, "../../tests");

// B — BLUEPRINT
router.post("/feature", async (req, res) => {
  const { testCase } = req.body;
  if (!testCase) return res.status(400).json({ error: "testCase is required" });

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
    const featurePath = path.join(TESTS_DIR, "features", "generated.feature");
    await fs.ensureDir(path.join(TESTS_DIR, "features"));
    await fs.writeFile(featurePath, featureContent);

    res.json({
      success: true,
      feature: featureContent,
      savedTo: "tests/features/generated.feature",
    });
  } catch (error) {
    console.error("Feature generation error:", error);
    res.status(500).json({ error: error.message });
  }
});

// L — LINK
router.post("/steps", async (req, res) => {
  const { featureContent } = req.body;
  if (!featureContent) return res.status(400).json({ error: "featureContent is required" });

  try {
    const completion = await groq.chat.completions.create({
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
- Use 'page' fixture from pytest-playwright
- OrangeHRM URL: https://opensource-demo.orangehrmlive.com
- Match each Gherkin step EXACTLY
- Use page.locator(), page.fill(), page.click(), expect()`,
        },
      ],
    });

    const stepsContent = completion.choices[0].message.content;
    const stepsPath = path.join(TESTS_DIR, "steps", "test_generated.py");
    await fs.ensureDir(path.join(TESTS_DIR, "steps"));
    await fs.writeFile(stepsPath, stepsContent);

    res.json({
      success: true,
      steps: stepsContent,
      savedTo: "tests/steps/test_generated.py",
    });
  } catch (error) {
    console.error("Steps generation error:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;