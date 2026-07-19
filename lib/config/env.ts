import { z } from "zod";

const publicEnvironmentSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().trim().min(1).default("DevRecall"),
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
});

const searchEnvironmentSchema = publicEnvironmentSchema.extend({
  UPSTASH_SEARCH_REST_URL: z.url(),
  UPSTASH_SEARCH_REST_TOKEN: z.string().min(1),
  UPSTASH_SEARCH_INDEX: z.literal("aamsdn-search").default("aamsdn-search"),
});

const vectorEnvironmentSchema = publicEnvironmentSchema.extend({
  UPSTASH_VECTOR_REST_URL: z.url(),
  UPSTASH_VECTOR_REST_TOKEN: z.string().min(1),
  UPSTASH_VECTOR_INDEX: z.literal("aamsdn-vec").default("aamsdn-vec"),
});

const verificationEnvironmentSchema = z.object({
  DEVRECALL_VERIFY_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(15_000),
  DEVRECALL_VERIFY_POLL_MS: z.coerce.number().int().positive().default(500),
});

const serverEnvironmentSchema = searchEnvironmentSchema
  .extend(vectorEnvironmentSchema.shape)
  .extend(verificationEnvironmentSchema.shape);

export type ServerEnvironment = z.infer<typeof serverEnvironmentSchema>;

type EnvironmentInput = Record<string, string | undefined>;

export function parseServerEnvironment(
  environment: EnvironmentInput = process.env,
): ServerEnvironment {
  return serverEnvironmentSchema.parse(environment);
}

export function parseSearchEnvironment(
  environment: EnvironmentInput = process.env,
) {
  return searchEnvironmentSchema.parse(environment);
}

export function parseVectorEnvironment(
  environment: EnvironmentInput = process.env,
) {
  return vectorEnvironmentSchema.parse(environment);
}

export function parseVerificationEnvironment(
  environment: EnvironmentInput = process.env,
) {
  return verificationEnvironmentSchema.parse(environment);
}

export function inspectServerEnvironment(
  environment: EnvironmentInput = process.env,
) {
  const result = serverEnvironmentSchema.safeParse(environment);

  if (result.success) {
    return { configured: true as const, issues: [] };
  }

  return {
    configured: false as const,
    issues: result.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    })),
  };
}

function inspectSchema(
  schema: typeof searchEnvironmentSchema | typeof vectorEnvironmentSchema,
  environment: EnvironmentInput,
) {
  const result = schema.safeParse(environment);
  return result.success
    ? { configured: true as const, issues: [] }
    : {
        configured: false as const,
        issues: result.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      };
}

export function inspectSearchEnvironment(
  environment: EnvironmentInput = process.env,
) {
  return inspectSchema(searchEnvironmentSchema, environment);
}

export function inspectVectorEnvironment(
  environment: EnvironmentInput = process.env,
) {
  return inspectSchema(vectorEnvironmentSchema, environment);
}
