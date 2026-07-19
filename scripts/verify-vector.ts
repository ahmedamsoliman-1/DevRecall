import {
  parseVectorEnvironment,
  parseVerificationEnvironment,
} from "../lib/config/env";
import { createVectorIndex } from "../lib/upstash/vector";
import { loadLocalEnvironment } from "./load-local-env";
import { makeProbeId, printReport, waitFor } from "./verification-utils";

loadLocalEnvironment();

const config = {
  ...parseVectorEnvironment(),
  ...parseVerificationEnvironment(),
};
const index = createVectorIndex();
const id = makeProbeId("vector");
const report: Record<string, unknown> = {
  service: "Upstash Vector",
  expectedIndex: config.UPSTASH_VECTOR_INDEX,
  probeId: id,
  cleanup: "pending",
};

try {
  const info = await index.info();
  report.info = info;
  const hostedEmbeddingModel = info.denseIndex?.embeddingModel;
  const data = "Copy a remote directory to this machine securely over SSH.";

  if (hostedEmbeddingModel) {
    report.inputMode = "provider-hosted text embedding";
    report.upsert = await index.upsert({
      id,
      data,
      metadata: {
        documentId: id,
        project: "devrecall-phase-zero",
        purpose: "service-verification",
      },
    });
    report.query = await waitFor({
      operation: () =>
        index.query({
          data: "How do I transfer a folder from another server?",
          topK: 5,
          includeData: true,
          includeMetadata: true,
        }),
      accepted: (results) => results.some((result) => result.id === id),
      timeoutMs: config.DEVRECALL_VERIFY_TIMEOUT_MS,
      pollMs: config.DEVRECALL_VERIFY_POLL_MS,
    });
  } else {
    report.inputMode =
      "numeric vectors (no hosted dense embedding model reported)";
    const vector = Array.from({ length: info.dimension }, (_, position) =>
      position === 0 ? 1 : 0,
    );
    report.upsert = await index.upsert({
      id,
      vector,
      metadata: {
        documentId: id,
        project: "devrecall-phase-zero",
        purpose: "service-verification",
      },
    });
    report.query = await waitFor({
      operation: () => index.query({ vector, topK: 5, includeMetadata: true }),
      accepted: (results) => results.some((result) => result.id === id),
      timeoutMs: config.DEVRECALL_VERIFY_TIMEOUT_MS,
      pollMs: config.DEVRECALL_VERIFY_POLL_MS,
    });
  }
} finally {
  report.cleanup = await index.delete(id).catch((error: unknown) => ({
    failed: error instanceof Error ? error.message : "Unknown cleanup error",
  }));
  printReport(report);
}
