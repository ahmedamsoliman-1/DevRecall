# DevRecall

DevRecall is a learning-first personal developer knowledge search platform. **Phase 0: discovery and service verification is complete.** Phase 1, the transparent Search Playground, is planned but not yet implemented.

## Start locally

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`. The read-only provider health endpoint is `http://localhost:3000/api/health`.

## Quality checks

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

## Live provider probes

```bash
npm run verify:search
npm run verify:vector
```

Each probe inserts one unique sample, queries it, and deletes it. See [Phase 0 verification](./docs/phase-0-service-verification.md) and [operations](./docs/operations.md).

## Next milestone

See the [Phase 1 Search Playground plan](./docs/phase-1-search-playground-plan.md). It intentionally exposes provider requests, responses, scores, and latency before DevRecall builds higher-level retrieval abstractions.
