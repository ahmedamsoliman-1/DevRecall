export function makeProbeId(provider: "search" | "vector") {
  return `devrecall-phase0-${provider}-${crypto.randomUUID()}`;
}

export async function waitFor<T>(options: {
  operation: () => Promise<T>;
  accepted: (value: T) => boolean;
  timeoutMs: number;
  pollMs: number;
}): Promise<{ value: T; attempts: number; elapsedMs: number }> {
  const startedAt = performance.now();
  let attempts = 0;

  while (true) {
    attempts += 1;
    const value = await options.operation();
    const elapsedMs = Math.round(performance.now() - startedAt);
    if (options.accepted(value)) return { value, attempts, elapsedMs };
    if (elapsedMs >= options.timeoutMs) {
      throw new Error(`Verification timed out after ${elapsedMs}ms`);
    }
    await new Promise((resolve) => setTimeout(resolve, options.pollMs));
  }
}

export function printReport(report: unknown) {
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
}
