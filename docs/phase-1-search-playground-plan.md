# Phase 1 — Search Playground Plan

## Objective

Build a transparent browser playground for independently exercising Upstash Search and Upstash Vector. The playground teaches provider mechanics and captures real behavior before the product adds document ingestion, authentication, or hybrid retrieval.

This phase will not claim retrieval quality and will not add a chatbot.

## Why this milestone comes next

Phase 0 proved the services work through scripts. Phase 1 moves those mechanics into a browser where requests, responses, scores, latency, consistency, and errors can be inspected without reading SDK code.

The playground is diagnostic infrastructure, not the final DevRecall search experience. Its provider-specific controls are intentionally explicit.

## Scope

### Search workspace

- Insert or update one sample document.
- Query with explicit `semanticWeight`, input enrichment, result limit, and optional filter.
- Fetch or delete a document by exact ID.
- Display sanitized request data, raw provider response, normalized result, latency, and errors.
- Explain that `semanticWeight: 0` is the closest currently exposed setting to lexical-only Search behavior.

### Vector workspace

- Inspect the live index configuration.
- Insert a numeric 1,536-dimensional vector with metadata.
- Query using a numeric vector and optional metadata filter.
- Fetch or delete a vector by exact ID.
- Display scores, metadata, raw response, normalized response, latency, and errors.
- Clearly state that text embedding is unavailable on `aamsdn-vec` until an external embedding adapter is selected.

### Shared behavior

- Generate safe unique probe IDs by default.
- Require explicit actions for mutations.
- Never expose REST URLs or tokens in request previews or error messages.
- Report partial failures and cleanup failures directly.
- Provide copyable sanitized JSON for experiments.
- Keep Search and Vector records separate so their score meanings are not conflated.

## Proposed architecture

```text
Browser form
    │
    ▼
Playground API route
    │ validate with Zod
    │ assign request ID
    │ measure latency
    ▼
Playground service
    │
    ├── Search adapter ──► aamsdn-search
    │
    └── Vector adapter ──► aamsdn-vec
    │
    ▼
Sanitized provider result + normalized result
    │
    ▼
Browser debug and learning panels
```

UI components will not import provider SDKs. Credentials and provider calls remain server-only.

## Proposed repository changes

```text
app/
  playground/page.tsx
  api/playground/search/route.ts
  api/playground/vector/route.ts
components/playground/
  search-workspace.tsx
  vector-workspace.tsx
  request-preview.tsx
  response-inspector.tsx
  latency-badge.tsx
lib/playground/
  contracts.ts
  schemas.ts
  search-service.ts
  vector-service.ts
  sanitize.ts
  timing.ts
tests/unit/playground/
tests/e2e/playground.spec.ts
docs/01-how-search-works.md
docs/02-keyword-search.md
docs/06-vector-search.md
docs/troubleshooting.md
```

Exact filenames may change if implementation reveals a simpler boundary, but any change will be explained before coding.

## API contracts

Use discriminated action requests so each mutation has a narrow validated payload.

```ts
type SearchPlaygroundRequest =
  | { action: "info" }
  | { action: "upsert"; document: PlaygroundSearchDocument }
  | { action: "search"; query: string; options: SearchOptions }
  | { action: "fetch"; id: string }
  | { action: "delete"; id: string };

type VectorPlaygroundRequest =
  | { action: "info" }
  | { action: "upsert"; record: NumericVectorRecord }
  | { action: "query"; vector: number[]; options: VectorQueryOptions }
  | { action: "fetch"; id: string }
  | { action: "delete"; id: string };
```

Responses will contain:

- action and request ID;
- total server-observed latency;
- sanitized request;
- raw provider response;
- normalized response;
- stable error category when unsuccessful.

## Validation and safety

- Enforce the Search document's current 1,500-character provider limit.
- Enforce exactly 1,536 finite numbers for dense Vector operations.
- Limit result counts and metadata size.
- Reject non-finite numbers, malformed filters, empty IDs, and oversized payloads.
- Never accept credentials, URLs, or index names from the browser.
- Never implement reset, bulk delete, or arbitrary index selection.
- Return exact-ID deletion counts so a missing target is visible.
- Treat provider errors as server-only details and return sanitized messages with request IDs.

Phase 1 precedes Firebase authentication, so the playground must be labeled local-development/internal-only. It must not be deployed publicly before Phase 2 adds authorization and ownership isolation.

## Testing plan

### Unit tests

- Every request action schema, including rejected dimensions and non-finite values.
- Sanitization of token-, URL-, and credential-like fields.
- Provider response normalization.
- Stable error categorization.
- Latency wrapper behavior.

### Integration tests

- Search insert/query/fetch/delete against the live service.
- Vector numeric insert/query/fetch/delete against the live service.
- Search filtering and Vector metadata filtering.
- Cleanup in `finally` and explicit cleanup-failure reporting.

Live tests remain opt-in and use unique IDs.

### Browser tests

- Run both read-only info actions.
- Submit a Search query and inspect raw/normalized panels.
- Reject an invalid Vector dimension before sending it.
- Insert and delete uniquely generated samples.
- Render useful empty and provider-error states.

Playwright will be introduced in this phase because browser behavior now exists to test.

## Milestone sequence

1. Define playground contracts, schemas, sanitization, and unit tests.
2. Implement server services around the existing adapters.
3. Add Search and Vector API routes with stable errors and timing.
4. Build the shared response inspector and learning explanations.
5. Build the Search workspace and verify all operations.
6. Build the Vector workspace and verify all operations.
7. Add opt-in live integration tests and Playwright coverage.
8. Run reproducible experiments, record actual behavior, and update learning documentation.

The repository must remain runnable after every step.

## Alternatives and tradeoffs

### One generic provider endpoint

A generic endpoint reduces route count but weakens type safety and makes it easier to mix incompatible Search and Vector concepts. Separate endpoints are preferable for the learning goal.

### Raw SDK responses only

Raw responses are useful diagnostically but couple UI code to provider shapes. Showing both raw and normalized forms teaches the boundary while preparing reusable internal contracts.

### Add an embedding provider immediately

That would enable text-based Vector experiments, but provider choice affects privacy, cost, dimensions, batching, and failure handling. Phase 1 should first make the existing numeric-vector behavior visible. Embedding-provider selection should be a separately explained decision before semantic ingestion work.

### Deploy the playground publicly

This is unsafe before authentication, authorization, and rate limiting. Phase 1 is a local/internal development tool.

## Acceptance criteria

- Search and Vector can each be inserted, queried, fetched, and deleted through the browser.
- Raw and normalized responses are both inspectable.
- Latency, score, metadata, request ID, and clear errors are visible.
- No credentials or provider URLs appear in browser payloads or bundles.
- Search and Vector behavior is explained without conflating their scores.
- Invalid Vector dimensions are rejected before a provider request.
- Live operations use unique IDs and reliably attempt cleanup.
- Formatting, linting, strict type checking, unit tests, browser tests, and production build pass.
- Actual observed provider behavior is documented.

## Completion experiment

Insert three competing Search documents and query exact, partial, misspelled, and natural-language variants with semantic weights 0, 0.5, and 1. Compare rankings and scores rather than merely checking whether a result appears.

For Vector, insert three simple numeric vectors whose angles are easy to reason about, query each direction, and compare cosine scores. This teaches similarity mechanics without pretending those synthetic vectors are semantic embeddings.

## Explicitly deferred

- Firebase authentication and owner isolation — Phase 2.
- Canonical knowledge-document CRUD — Phase 3.
- Product keyword search experience — Phase 4.
- Markdown chunking and real semantic retrieval — Phase 5.
- Hybrid fusion, reranking, evaluation laboratory, and RAG — later phases.
