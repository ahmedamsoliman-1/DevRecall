import "server-only";

import { Index } from "@upstash/vector";

import { parseVectorEnvironment } from "@/lib/config/env";

export type VerificationVectorMetadata = {
  documentId: string;
  project: string;
  purpose: string;
};

export function createVectorIndex(
  environment: NodeJS.ProcessEnv = process.env,
) {
  const config = parseVectorEnvironment(environment);

  return new Index<VerificationVectorMetadata>({
    url: config.UPSTASH_VECTOR_REST_URL,
    token: config.UPSTASH_VECTOR_REST_TOKEN,
  });
}
