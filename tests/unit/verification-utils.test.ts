import { describe, expect, it, vi } from "vitest";

import { waitFor } from "../../scripts/verification-utils";

describe("waitFor", () => {
  it("reports attempts made before an eventually consistent read succeeds", async () => {
    let attempts = 0;
    const result = await waitFor({
      operation: async () => ++attempts,
      accepted: (value) => value === 3,
      timeoutMs: 100,
      pollMs: 1,
    });

    expect(result.value).toBe(3);
    expect(result.attempts).toBe(3);
  });

  it("fails explicitly instead of hiding a consistency timeout", async () => {
    vi.useFakeTimers();
    const promise = waitFor({
      operation: async () => false,
      accepted: Boolean,
      timeoutMs: 10,
      pollMs: 5,
    });
    const expectation = expect(promise).rejects.toThrow("timed out");
    await vi.runAllTimersAsync();
    await expectation;
    vi.useRealTimers();
  });
});
