import { describe, expect, it } from "vitest";

import {
  inspectSearchEnvironment,
  inspectServerEnvironment,
  parseServerEnvironment,
} from "../../lib/config/env";

const validEnvironment = {
  NEXT_PUBLIC_APP_NAME: "DevRecall",
  NEXT_PUBLIC_APP_URL: "http://localhost:3000",
  UPSTASH_SEARCH_REST_URL: "https://search.example.com",
  UPSTASH_SEARCH_REST_TOKEN: "search-secret",
  UPSTASH_SEARCH_INDEX: "aamsdn-search",
  UPSTASH_VECTOR_REST_URL: "https://vector.example.com",
  UPSTASH_VECTOR_REST_TOKEN: "vector-secret",
  UPSTASH_VECTOR_INDEX: "aamsdn-vec",
};

describe("server environment", () => {
  it("accepts the required server-only configuration", () => {
    expect(parseServerEnvironment(validEnvironment)).toMatchObject({
      UPSTASH_SEARCH_INDEX: "aamsdn-search",
      UPSTASH_VECTOR_INDEX: "aamsdn-vec",
    });
  });

  it("rejects a missing credential without returning secret values", () => {
    const environment = { ...validEnvironment };
    delete (environment as Partial<typeof environment>)
      .UPSTASH_VECTOR_REST_TOKEN;

    const result = inspectServerEnvironment(environment);
    expect(result.configured).toBe(false);
    expect(JSON.stringify(result)).not.toContain("search-secret");
  });

  it("rejects accidental index substitutions", () => {
    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        UPSTASH_SEARCH_INDEX: "wrong-index",
      }),
    ).toThrow();
  });

  it("reports each provider configuration independently", () => {
    const environment = { ...validEnvironment, UPSTASH_VECTOR_REST_TOKEN: "" };

    expect(inspectSearchEnvironment(environment).configured).toBe(true);
    expect(inspectServerEnvironment(environment).configured).toBe(false);
  });
});
