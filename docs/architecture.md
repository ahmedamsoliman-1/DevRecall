# DevRecall Architecture

## Phase 0 boundary

All provider calls originate in server-only modules. Browser code calls a Next.js route; the route calls internal adapters; the adapters validate configuration and construct official Upstash SDK clients.

```text
Browser -> Next.js server route -> internal adapter -> official SDK -> Upstash
```

The Upstash indexes are retrieval systems, not yet a canonical source of truth. Phase 0 deliberately avoids introducing a document repository abstraction before document CRUD exists.

## Index responsibilities

- Search (`aamsdn-search`) will retrieve complete documents for lexical and provider-blended searches. Its current API can blend full-text and semantic signals; DevRecall must set and expose the intended mode rather than accept hidden defaults.
- Vector (`aamsdn-vec`) will retrieve semantically related chunks. Its live `info()` response confirmed a dense, 1,536-dimensional cosine index without a hosted embedding model, so a future internal embedding adapter must provide numeric vectors.

Credentials are parsed only in server modules and never use a `NEXT_PUBLIC_` prefix.
