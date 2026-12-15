import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";

// Run the actual CLI gate against fixture reports; no dependencies are installed.
const dir = mkdtempSync(join(tmpdir(), "tradehq-audit-fixture-"));
try {
  writeFileSync(join(dir, "npm"),
    '#!/bin/sh\nprintf "%s\\n" "$TRADEHQ_AUDIT_FIXTURE"\nexit "$TRADEHQ_AUDIT_EXIT"\n',
    { mode: 0o700 });
  const cases = [
    ["clean", { metadata: { vulnerabilities: { high: 0, critical: 0 } }, vulnerabilities: {} }, 0, 0],
    ["moderate only", { metadata: { vulnerabilities: { high: 0, critical: 0 } }, vulnerabilities: { fixture: { severity: "moderate" } } }, 1, 0],
    ["high", { metadata: { vulnerabilities: { high: 1, critical: 0 } }, vulnerabilities: { fixture: { severity: "high" } } }, 1, 1],
    ["critical", { metadata: { vulnerabilities: { high: 0, critical: 1 } }, vulnerabilities: {} }, 1, 1],
    ["incomplete", { metadata: { vulnerabilities: {} }, vulnerabilities: {} }, 0, 1],
    ["registry unavailable", { error: { code: "E503" } }, 1, 1],
  ];
  for (const [label, report, npmStatus, gateStatus] of cases) {
    const run = spawnSync(process.execPath, ["scripts/report-npm-dependency-security.mjs", "--runtime-gate"], {
      env: { ...process.env, PATH: dir + delimiter + process.env.PATH,
        TRADEHQ_AUDIT_FIXTURE: JSON.stringify(report), TRADEHQ_AUDIT_EXIT: String(npmStatus) },
      encoding: "utf8",
    });
    assert.equal(run.status, gateStatus, label + ": " + run.stderr);
  }
  console.log("PASS advisory gate: clean, moderate, high, critical, incomplete, registry unavailable");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
