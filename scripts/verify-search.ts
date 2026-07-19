import {
  parseSearchEnvironment,
  parseVerificationEnvironment,
} from "../lib/config/env";
import { createSearchIndex } from "../lib/upstash/search";
import { loadLocalEnvironment } from "./load-local-env";
import { makeProbeId, printReport, waitFor } from "./verification-utils";

loadLocalEnvironment();

const config = {
  ...parseSearchEnvironment(),
  ...parseVerificationEnvironment(),
};
const index = createSearchIndex();
const id = makeProbeId("search");
const insertedAt = new Date().toISOString();

const report: Record<string, unknown> = {
  service: "Upstash Search",
  expectedIndex: config.UPSTASH_SEARCH_INDEX,
  probeId: id,
  cleanup: "pending",
};

try {
  report.infoBefore = await index.info();
  report.upsert = await index.upsert({
    id,
    content: {
      title: "DevRecall Phase Zero Quasar probe",
      body: "NoLivingConnectionsError appears when a Redis client loses every connection.",
      project: "devrecall-phase-zero",
      tags: ["redis", "verification"],
    },
    metadata: { purpose: `phase-0-${insertedAt}` },
  });

  report.exactQuery = await waitFor({
    operation: () =>
      index.search({
        query: "NoLivingConnectionsError",
        limit: 5,
        semanticWeight: 0,
        inputEnrichment: false,
      }),
    accepted: (results) => results.some((result) => result.id === id),
    timeoutMs: config.DEVRECALL_VERIFY_TIMEOUT_MS,
    pollMs: config.DEVRECALL_VERIFY_POLL_MS,
  });

  report.filteredQuery = await index.search({
    query: "Redis connection",
    limit: 5,
    semanticWeight: 0,
    inputEnrichment: false,
    filter: { project: { equals: "devrecall-phase-zero" } },
  });
  report.prefixQuery = await index.search({
    query: "NoLivingConnections",
    limit: 5,
    semanticWeight: 0,
    inputEnrichment: false,
  });
  report.typoQuery = await index.search({
    query: "NoLivingConnecitonsError",
    limit: 5,
    semanticWeight: 0,
    inputEnrichment: false,
  });
} finally {
  report.cleanup = await index.delete(id).catch((error: unknown) => ({
    failed: error instanceof Error ? error.message : "Unknown cleanup error",
  }));
  printReport(report);
}
