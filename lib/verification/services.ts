import "server-only";

import {
  inspectSearchEnvironment,
  inspectVectorEnvironment,
} from "@/lib/config/env";
import { createSearchIndex } from "@/lib/upstash/search";
import { createVectorIndex } from "@/lib/upstash/vector";
import type { ServiceCheck } from "@/lib/verification/contracts";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown provider error";
}

export async function checkSearch(): Promise<ServiceCheck> {
  const startedAt = performance.now();
  try {
    const info = await createSearchIndex().info();
    return {
      service: "search",
      status: "ok",
      latencyMs: Math.round(performance.now() - startedAt),
      details: info,
    };
  } catch (error) {
    return {
      service: "search",
      status: "error",
      latencyMs: Math.round(performance.now() - startedAt),
      error: errorMessage(error),
    };
  }
}

export async function checkVector(): Promise<ServiceCheck> {
  const startedAt = performance.now();
  try {
    const info = await createVectorIndex().info();
    return {
      service: "vector",
      status: "ok",
      latencyMs: Math.round(performance.now() - startedAt),
      details: info,
    };
  } catch (error) {
    return {
      service: "vector",
      status: "error",
      latencyMs: Math.round(performance.now() - startedAt),
      error: errorMessage(error),
    };
  }
}

export async function checkServices() {
  const configuration = {
    search: inspectSearchEnvironment(),
    vector: inspectVectorEnvironment(),
  };
  const checks: Promise<ServiceCheck>[] = [];
  if (configuration.search.configured) checks.push(checkSearch());
  if (configuration.vector.configured) checks.push(checkVector());
  const services = await Promise.all(checks);
  const allConfigured =
    configuration.search.configured && configuration.vector.configured;

  return {
    status:
      allConfigured && services.every((service) => service.status === "ok")
        ? ("ok" as const)
        : services.length > 0
          ? ("degraded" as const)
          : ("not_configured" as const),
    configuration,
    services,
  };
}
