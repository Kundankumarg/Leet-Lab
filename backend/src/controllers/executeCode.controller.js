
import { db } from '../libs/db.js';

import {
  getLanguageName,
  poolBatchResults,
  submitBatch,
} from '../libs/codebox.lib.js';

import { buildFunctionCode } from '../libs/functionRunner.js';

export const executeCode = async (req, res) => {
  const {
    source_code,
    language_id,
    stdin,
    expected_outputs,
    problemId,
    mode = "submit",
    executionMode = "CP",
    functionName,
  } = req.body;

  const userId = req.user.id;

  try {
    if (
      !Array.isArray(stdin) ||
      stdin.length === 0 ||
      !Array.isArray(expected_outputs) ||
      expected_outputs.length !== stdin.length
    ) {
      return res.status(400).json({
        error: "Invalid or missing test cases",
      });
    }

    let submissions;

    // FUNCTION MODE
    if (executionMode === "FUNCTION") {
      const language =
        language_id === 71 ? "python" :
        language_id === 63 ? "javascript" :
        null;

      if (!language || !functionName) {
        return res.status(400).json({
          error: "Function mode requires Python/JavaScript and functionName",
        });
      }

      submissions = stdin.map((input) => ({
        source_code: buildFunctionCode({
          sourceCode: source_code,
          language,
          functionName,
        }),
        language_id,
        stdin: input,
        base64_encoded: false,
        wait: false,
      }));
    }

    // COMPETITIVE PROGRAMMING MODE
    else if (executionMode === "CP") {
      submissions = stdin.map((input) => ({
        source_code,
        language_id,
        stdin: input,
        base64_encoded: false,
        wait: false,
      }));
    } else {
      return res.status(400).json({
        error: "Invalid execution mode",
      });
    }

    const submitResponse = await submitBatch(submissions);

    const tokens = submitResponse.map((item) => item.token);

    const results = await poolBatchResults(tokens);

    let allPassed = true;

    const detailedResults = results.map((result, i) => {
      const stdout = result.stdout?.trim() || "";
      const expected = expected_outputs[i]?.trim() || "";

      const passed =
        result.status.id === 3 && stdout === expected;

      if (!passed) allPassed = false;

      return {
        testCase: i + 1,
        passed,
        stdout: stdout || null,
        expected,
        stderr: result.stderr || null,
        compile_output: result.compile_output || null,
        status: result.status.description,
        memory: result.memory ? `${result.memory} KB` : undefined,
        time: result.time ? `${result.time} s` : undefined,
      };
    });

    // RUN MODE
    if (mode === "run") {
      const runResults = detailedResults.map((result) => ({
        testCase: result.testCase,
        passed: result.passed,
        stdout: result.stdout,
        expected: result.expected,
        stderr: result.stderr,
        compileOutput: result.compile_output,
        status: result.status,
        memory: result.memory,
        time: result.time,
      }));

      return res.status(200).json({
        success: true,
        message: "Code executed successfully",
        submission: {
          sourceCode: source_code,
          language: getLanguageName(language_id),
          status: allPassed ? "Accepted" : "Wrong Answer",
          testCases: runResults,
        },
      });
    }

    // SAVE SUBMISSION
    const submission = await db.submission.create({
      data: {
        userId,
        problemId,
        sourceCode: source_code,
        language: getLanguageName(language_id),
        stdin: stdin.join("\n"),
        stdout: JSON.stringify(
          detailedResults.map((result) => result.stdout)
        ),
        stderr: detailedResults.some((result) => result.stderr)
          ? JSON.stringify(detailedResults.map((result) => result.stderr))
          : null,
        compileOutput: detailedResults.some((result) => result.compile_output)
          ? JSON.stringify(
              detailedResults.map((result) => result.compile_output)
            )
          : null,
        status: allPassed ? "Accepted" : "Wrong Answer",
        memory: detailedResults.some((result) => result.memory)
          ? JSON.stringify(detailedResults.map((result) => result.memory))
          : null,
        time: detailedResults.some((result) => result.time)
          ? JSON.stringify(detailedResults.map((result) => result.time))
          : null,
      },
    });

    if (allPassed) {
      await db.problemSolved.upsert({
        where: {
          userId_problemId: { userId, problemId },
        },
        update: {},
        create: { userId, problemId },
      });
    }

    const testCaseResults = detailedResults.map((result) => ({
      submissionId: submission.id,
      testCase: result.testCase,
      passed: result.passed,
      stdout: result.stdout,
      expected: result.expected,
      stderr: result.stderr,
      compileOutput: result.compile_output,
      status: result.status,
      memory: result.memory,
      time: result.time,
    }));

    await db.testCaseResult.createMany({
      data: testCaseResults,
    });

    const submissionWithTestCases = await db.submission.findUnique({
      where: { id: submission.id },
      include: { testCases: true },
    });

    return res.status(200).json({
      success: true,
      message: "Code executed successfully",
      submission: submissionWithTestCases,
    });

  } catch (error) {
    console.error("Error executing code:", error);

    return res.status(500).json({
      error: "Failed to execute code",
      details: error.message,
    });
  }
};
