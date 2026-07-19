# Phase 0 — Service Verification Record

## Purpose

A successful connection only proves that a URL answered. The probes exercise the operation DevRecall actually needs: insert, wait until queryable, inspect the result, and delete the exact sample record.

## Documentation-confirmed behavior

These observations come from the installed SDK types and current Upstash documentation, not yet from the project owner's live indexes:

- `@upstash/search` 0.1.7 requires a database REST URL/token and selects a named index through `client.index(name)`.
- Search content is searchable and filterable; metadata is filterable but not searchable.
- Search exposes `semanticWeight` from 0 to 1, query enrichment, optional reranking, and scores normalized from 0 to 1.
- The documented default Search behavior is blended, with semantic weight 0.75 and input enrichment enabled. DevRecall's lexical probe explicitly sets semantic weight to 0 and disables enrichment.
- Current Search documentation limits each document to 1,500 characters.
- `@upstash/vector` 1.2.3 exposes `info()`, including dimension, similarity function, optional dense/sparse index details, and optional embedding model names.
- Vector raw-text upsert/query is supported only when the live index has a hosted embedding model. Otherwise numeric vectors matching the reported dimension are required.
- Vector info counters can be eventually consistent.

## Live observations

Status: **verified on 2026-07-20 (Asia/Dubai)**. Both live probes completed insert, query, and exact-ID cleanup successfully. The first sandboxed attempts failed at DNS resolution as expected under restricted network access; the successful observations below came from approved network-enabled runs.

### Search

- Index info before the probe reported 0 documents and 0 pending documents.
- Upsert returned `Success`.
- The exact query `NoLivingConnectionsError`, with `semanticWeight: 0` and input enrichment disabled, returned the probe at score 0.5.
- The exact result became visible on attempt 2 after 1,484 ms, confirming observable indexing delay in this run.
- Filtering the content field `project` returned the probe at score 0.5.
- A partial identifier and a misspelled identifier both returned the only indexed candidate at score 0. Because an empty database had only one candidate, this is not evidence of useful prefix or typo tolerance. Those behaviors remain unconfirmed until tested against a discriminating multi-document fixture.
- Exact-ID deletion reported 1 deleted document.

The project owner independently repeated the probe. That run succeeded on the first query attempt after 2,179 ms, returned the same exact-match score of 0.5, and deleted exactly one document. This confirms the script is reproducible while also showing that attempt count alone is not a latency measurement: one provider request can take longer than several faster attempts.

### Vector

- Index type: `DENSE`.
- Dimension: 1,536.
- Similarity function: `COSINE`.
- Hosted embedding model: none (the API returned an empty embedding-model value).
- The assumption that this index can accept raw text is rejected. DevRecall must supply numeric 1,536-dimensional vectors from an external embedding provider behind an internal adapter.
- Numeric-vector upsert returned `Success`.
- The identical-vector query returned the probe at similarity 1.0 on attempt 2 after 1,059 ms.
- Exact-ID deletion reported 1 deleted vector.

The project owner independently repeated the probe. The vector appeared on attempt 2 after 1,051 ms, scored 1.0 against itself, and cleanup deleted exactly one vector. This closely reproduced the original run.

These results confirm transport and index mechanics, not retrieval quality. A vector queried against itself should score perfectly and says nothing about semantic relevance.

## Cleanup and failure behavior

Both scripts delete only their generated ID in `finally`. A timeout, query failure, or cleanup failure is surfaced; partial verification is never reported as success.

## Phase 0 acceptance checklist

- [x] Repository initialized with Next.js App Router and strict TypeScript.
- [x] Formatting, linting, unit tests, production build, and dependency audit pass.
- [x] Environment configuration is validated without exposing credentials.
- [x] Search and Vector SDK logic is behind server-only adapters.
- [x] Read-only health endpoint reports providers independently.
- [x] Search insert, query, filtering, consistency wait, and exact-ID deletion verified live.
- [x] Vector configuration, numeric upsert, query, consistency wait, and exact-ID deletion verified live.
- [x] Actual provider behavior and rejected assumptions documented.

**Phase 0 status: complete.**
