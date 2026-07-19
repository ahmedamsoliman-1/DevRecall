# DevRecall Operations

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Add the two Upstash REST URLs and tokens. Do not commit the file.
3. Keep the required index names as `aamsdn-search` and `aamsdn-vec`.
4. Run `npm run verify:services` before relying on either provider.

## Verification safety

Each provider script creates a uniquely named `devrecall-phase0-*` record, waits for it to become queryable, and deletes that exact ID in a `finally` block. It never resets an index or bulk-deletes records. Cleanup failure is printed explicitly.

Both live probes were successfully run on 2026-07-20 and independently repeated by the project owner. Search took one or two attempts across observed runs; Vector took two. Callers must not assume writes are immediately searchable.

The health endpoint evaluates providers independently and performs read-only `info()` calls for each configured provider. It returns HTTP 503 when configuration is missing or a provider cannot be reached, without returning credential values. This makes a partial outage visible instead of suppressing the healthy provider's result.

## Commands

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run verify:search
npm run verify:vector
npm run dev
curl --fail http://localhost:3000/api/health
```

Live verification commands use real service requests and may incur provider usage. They are deliberately excluded from the default unit-test suite.

## Dependency security

Phase 0 overrides Next.js's pinned PostCSS 8.4.31 with patched PostCSS 8.5.20 because the former is affected by GHSA-qx2v-qp2m-jg93. This same-major override passes the production build and should be removed once Next.js directly resolves a patched version.
