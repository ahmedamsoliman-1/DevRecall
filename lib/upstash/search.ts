import "server-only";

import { Search } from "@upstash/search";

import { parseSearchEnvironment } from "@/lib/config/env";

export type VerificationSearchContent = {
  title: string;
  body: string;
  project: string;
  tags: string[];
};

export type VerificationSearchMetadata = {
  purpose: string;
};

export function createSearchIndex(
  environment: NodeJS.ProcessEnv = process.env,
) {
  const config = parseSearchEnvironment(environment);
  const client = new Search({
    url: config.UPSTASH_SEARCH_REST_URL,
    token: config.UPSTASH_SEARCH_REST_TOKEN,
  });

  return client.index<VerificationSearchContent, VerificationSearchMetadata>(
    config.UPSTASH_SEARCH_INDEX,
  );
}
