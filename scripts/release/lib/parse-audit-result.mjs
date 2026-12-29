/** Validate the Bun audit process result before applying any policy exceptions. */
export function parseAuditResult(audit) {
  if (audit.error) throw audit.error;
  if (audit.signal || !Number.isInteger(audit.status) || audit.status < 0) {
    throw new Error("bun audit did not complete.");
  }
  let report;
  try {
    report = JSON.parse(audit.stdout);
  } catch {
    throw new Error("bun audit did not return JSON.");
  }
  if (!report || typeof report !== "object" || Array.isArray(report)) {
    throw new Error("bun audit did not return an advisory object.");
  }
  for (const [name, advisories] of Object.entries(report)) {
    if (!name || !Array.isArray(advisories) || advisories.length === 0) {
      throw new Error("bun audit returned an invalid advisory list.");
    }
    for (const advisory of advisories) {
      if (!advisory || !Number.isSafeInteger(advisory.id) ||
          !["low", "moderate", "high", "critical", "info"].includes(advisory.severity)) {
        throw new Error("bun audit returned an invalid advisory.");
      }
    }
  }
  return report;
}