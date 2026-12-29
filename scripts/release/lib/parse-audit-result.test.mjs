import test from "node:test";
import assert from "node:assert/strict";
import { parseAuditResult } from "./parse-audit-result.mjs";

test("accepts only an explicit valid empty result", () => {
  assert.deepEqual(parseAuditResult({status: 0, stdout: "{}"}), {});
  assert.throws(() => parseAuditResult({status: 0, stdout: ""}), /did not return JSON/);
});
test("preserves advisory IDs and severities for the subsequent exception policy", () => {
  const report = {"example-dependency": [{id: 123, severity: "high"}]};
  assert.deepEqual(parseAuditResult({status: 1, stdout: JSON.stringify(report)}), report);
});
test("rejects interrupted and malformed responses", () => {
  for (const result of [
    {status: null, signal: "SIGTERM", stdout: "{}"},
    {status: 0, stdout: "null"},
    {status: 0, stdout: "[]"},
    {status: 0, stdout: '{"example":[]}'},
    {status: 0, stdout: '{"example":[{"id":123,"severity":"unknown"}]}'}
  ]) assert.throws(() => parseAuditResult(result));
});