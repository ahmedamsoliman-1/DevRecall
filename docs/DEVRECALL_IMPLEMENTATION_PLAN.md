# DevRecall — Learning-First Search Platform

## Project Handoff and Implementation Plan

## 1. Project Overview

**Project name:** DevRecall  
**Tagline:** Learn Modern Search by Building It Yourself

DevRecall is a browser-based personal developer knowledge platform for storing, organizing, and searching technical knowledge.

The application will store content such as:

- Project documentation
- Markdown notes
- Architecture plans
- Troubleshooting guides
- Terminal commands
- Code snippets
- Error messages and their solutions
- Architecture Decision Records
- Useful links
- Repository documentation
- Personal engineering notes

The project must use both of the available databases:

- **Upstash Search index:** `aamsdn-search`
- **Upstash Vector index:** `aamsdn-vec`

The project has two equally important objectives:

1. Build a genuinely useful personal developer knowledge search engine.
2. Teach the project owner how modern keyword, semantic, vector, hybrid, reranking, and Retrieval-Augmented Generation systems work.

This must not be treated as a project where the AI silently generates code. The implementing LLM must act as a software architect, senior engineer, and teacher throughout the work.

---

## 2. Core Instruction to the Implementing LLM

You are implementing DevRecall while pair-programming with the project owner.

Do not silently make significant architectural or implementation decisions.

For every meaningful feature:

1. Explain the problem being solved.
2. Explain the relevant technical concept.
3. Present the proposed design.
4. Explain why the design was chosen.
5. Mention reasonable alternatives and tradeoffs.
6. Implement the feature.
7. Verify the implementation.
8. Demonstrate how it works.
9. Suggest a small experiment the project owner can run.
10. Update the project documentation.

The educational outcome is as important as the working application.

Do not hide complexity behind libraries without explaining what the library is doing.

Prefer clear, maintainable, production-quality code over clever or compressed implementations.

When making assumptions, document them.

When an external service behaves differently from expectations, investigate and explain the observed behavior rather than working around it silently.

---

## 3. What the Project Owner Should Learn

By the end of the project, the project owner should understand:

- What full-text search is
- What an inverted index is
- How text is tokenized
- The difference between exact, prefix, fuzzy, and semantic matching
- What BM25-style relevance ranking means
- What an embedding is
- How text becomes a numerical vector
- What vector dimensions represent conceptually
- What cosine similarity and distance metrics mean
- How approximate nearest-neighbor search works conceptually
- Why vector search can retrieve semantically related text
- Where semantic search performs badly
- Why keyword search remains important
- How metadata filtering works
- How document chunking affects retrieval
- How chunk size and overlap affect precision and recall
- What hybrid search is
- How result fusion works
- What Reciprocal Rank Fusion is
- What reranking is
- How search quality can be evaluated
- What precision, recall, and relevance mean
- How RAG works
- How retrieved context should be cited
- Why source-grounded answers are important
- How latency, cost, storage, and quality trade off against one another

---

## 4. Product Scope

### 4.1 Initial Content Types

DevRecall should support these knowledge record types:

- `note`
- `command`
- `error`
- `solution`
- `plan`
- `documentation`
- `code-snippet`
- `architecture-decision`
- `link`
- `repository-file`

### 4.2 Initial Sources

The first version should support:

- Manual document creation
- Markdown pasted into the browser
- Markdown file upload
- Local directory ingestion through a CLI script
- Seed data supplied by the repository

Later versions may add:

- GitHub repository ingestion
- Automatic repository synchronization
- PDF ingestion
- Web-page ingestion
- Browser extension capture
- VS Code extension integration
- Envault or NuVault integration

These later features are not part of the initial MVP unless the core milestones are complete and stable.

### 4.3 Search Modes

The user must be able to explicitly select:

- **Keyword**
- **Semantic**
- **Hybrid**

The interface must make the differences between these modes visible.

The application should not present a single unexplained “magic search” box during the learning stages.

---

## 5. Technology Stack

Use the following initial stack:

- Next.js with the App Router
- TypeScript with strict type checking
- Tailwind CSS
- Firebase Authentication
- Upstash Search
- Upstash Vector
- Zod for runtime input validation
- Vitest or Jest for unit tests
- Playwright for essential browser tests

Optional:

- Upstash Redis for caching, search history, experiment runs, and background job state
- A background queue if repository or large-file ingestion is added later

Do not introduce a traditional relational database during the initial learning stages unless a concrete requirement makes it necessary.

If a primary document store becomes necessary, explain why Search and Vector indexes should not automatically be treated as the canonical source of truth.

---

## 6. Environment Configuration

Create an `.env.example` that documents every required variable without including secrets.

Expected variables may include:

```env
NEXT_PUBLIC_APP_NAME=DevRecall
NEXT_PUBLIC_APP_URL=http://localhost:3000

NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

FIREBASE_ADMIN_PROJECT_ID=
FIREBASE_ADMIN_CLIENT_EMAIL=
FIREBASE_ADMIN_PRIVATE_KEY=

UPSTASH_SEARCH_URL=
UPSTASH_SEARCH_TOKEN=
UPSTASH_SEARCH_INDEX=aamsdn-search

UPSTASH_VECTOR_REST_URL=
UPSTASH_VECTOR_REST_TOKEN=
UPSTASH_VECTOR_INDEX=aamsdn-vec

DEVRECALL_ENABLE_EXPERIMENTS=true
DEVRECALL_MAX_DOCUMENT_BYTES=1048576
DEVRECALL_DEFAULT_CHUNK_SIZE=800
DEVRECALL_DEFAULT_CHUNK_OVERLAP=120
```

The exact Upstash variable names should be confirmed against the installed SDK and current service credentials before implementation.

Never expose server-side credentials through `NEXT_PUBLIC_*` variables.

Never log credentials.

Never ingest `.env` files, API keys, passwords, private certificates, tokens, or secrets into either search database.

---

## 7. High-Level Architecture

```text
                           ┌──────────────────────┐
                           │      Browser UI      │
                           │ Next.js App Router   │
                           └──────────┬───────────┘
                                      │
                                      ▼
                           ┌──────────────────────┐
                           │ Server Actions / API │
                           │ Auth + Validation    │
                           └──────────┬───────────┘
                                      │
                      ┌───────────────┴────────────────┐
                      │                                │
                      ▼                                ▼
           ┌────────────────────┐          ┌────────────────────┐
           │   Upstash Search   │          │   Upstash Vector   │
           │ Lexical retrieval  │          │ Semantic retrieval │
           │ Filters / sorting  │          │ Similarity search  │
           └──────────┬─────────┘          └──────────┬─────────┘
                      │                                │
                      └───────────────┬────────────────┘
                                      ▼
                           ┌──────────────────────┐
                           │ Ranking and Fusion   │
                           │ Dedupe + explanations│
                           └──────────┬───────────┘
                                      ▼
                           ┌──────────────────────┐
                           │ Results / RAG Answer │
                           └──────────────────────┘
```

---

## 8. Data Model

### 8.1 Canonical Knowledge Document

```ts
export type KnowledgeDocumentType =
  | "note"
  | "command"
  | "error"
  | "solution"
  | "plan"
  | "documentation"
  | "code-snippet"
  | "architecture-decision"
  | "link"
  | "repository-file";

export interface KnowledgeDocument {
  id: string;
  ownerId: string;

  title: string;
  content: string;
  summary?: string;

  project: string;
  type: KnowledgeDocumentType;
  tags: string[];

  source: {
    type: "manual" | "upload" | "local-directory" | "github";
    path?: string;
    url?: string;
    repository?: string;
    commitSha?: string;
  };

  contentHash: string;
  version: number;

  createdAt: string;
  updatedAt: string;
}
```

### 8.2 Vector Chunk

```ts
export interface KnowledgeChunk {
  id: string;
  documentId: string;
  ownerId: string;

  position: number;
  headingPath: string[];
  content: string;
  tokenEstimate: number;

  metadata: {
    project: string;
    type: KnowledgeDocumentType;
    tags: string[];
    sourcePath?: string;
    documentVersion: number;
  };
}
```

### 8.3 Identity Rules

Use deterministic relationships:

```text
Document ID:
doc_<uuid>

Chunk ID:
<documentId>:chunk:<zero-padded-position>

Example:
doc_123:chunk:0001
```

Updating a document should either:

- replace all chunks belonging to the prior document version, or
- use versioned chunk IDs and remove stale versions after the new version succeeds

The implementation must explain and protect against partial indexing failures.

---

## 9. Index Responsibilities

### 9.1 Upstash Search

Use the Search index for:

- Exact terms
- Technical identifiers
- Error codes
- Class names
- Function names
- File paths
- Command fragments
- Prefix matching
- Typo-tolerant matching where supported
- Filtering by project, type, tags, and source
- Sorting and faceting where supported

Example query:

```text
NoLivingConnectionsError
```

This should favor documents containing that exact identifier.

### 9.2 Upstash Vector

Use the Vector index for:

- Natural-language queries
- Conceptual similarity
- Related troubleshooting notes
- Similar architecture decisions
- Similar commands expressed with different wording
- Retrieval for RAG

Example query:

```text
Why does Redis keep disconnecting after a few seconds?
```

This should be capable of finding a document titled:

```text
Redis connection timeout and reconnect loop
```

even where the words are not identical.

### 9.3 Shared Metadata

Metadata required for filtering and traceability should be present in both systems when supported:

- `ownerId`
- `documentId`
- `project`
- `type`
- `tags`
- `sourcePath`
- `documentVersion`
- `createdAt`
- `updatedAt`

Do not place the complete original document in Vector metadata if that creates unnecessary size or duplication.

---

## 10. Document Ingestion Pipeline

```text
Input document
      │
      ▼
Validate type and size
      │
      ▼
Normalize content
      │
      ▼
Detect title and headings
      │
      ▼
Calculate content hash
      │
      ├── Existing identical hash → skip
      │
      ▼
Create canonical document
      │
      ├───────────────────────────────┐
      ▼                               ▼
Index complete document          Chunk document
in Upstash Search                    │
                                     ▼
                              Generate embeddings
                                     │
                                     ▼
                              Store vector chunks
```

### 10.1 Validation

Validate:

- Authentication
- Ownership
- Required title
- Non-empty content
- Content type
- Maximum byte size
- Allowed tags
- Allowed source types
- Source path safety
- Duplicate content

### 10.2 Normalization

Normalization may include:

- Consistent line endings
- Trimming unnecessary whitespace
- Preserving code blocks
- Preserving headings
- Removing repeated boilerplate only when safe
- Normalizing tags
- Creating a stable content hash

Do not aggressively normalize content in ways that damage code snippets or commands.

### 10.3 Chunking

Start with heading-aware chunking.

Recommended order:

1. Split Markdown by headings.
2. Preserve heading hierarchy as `headingPath`.
3. Keep fenced code blocks intact when reasonably possible.
4. Split oversized sections by paragraphs.
5. Split oversized paragraphs by sentence or safe character boundaries.
6. Add controlled overlap between neighboring chunks.

Initial configurable defaults:

```text
Target chunk size: approximately 800 tokens
Overlap: approximately 120 tokens
```

These are starting values, not unquestionable constants.

The experiment system must make chunk size and overlap configurable so their effects can be observed.

### 10.4 Failure Handling

Ingestion must expose useful states:

- `pending`
- `processing`
- `completed`
- `partially_failed`
- `failed`

For the MVP, synchronous ingestion is acceptable for small documents.

Repository ingestion and large files should later move to a background job model.

If indexing succeeds in one database and fails in the other, do not report full success.

Return an explicit partial failure and provide a retry or repair mechanism.

---

## 11. Search Pipeline

### 11.1 Keyword Search

```text
User query
   │
   ▼
Normalize query
   │
   ▼
Apply ownership filter
   │
   ▼
Apply optional project/type/tag filters
   │
   ▼
Query Upstash Search
   │
   ▼
Normalize provider result
   │
   ▼
Return ranked documents
```

The UI should display:

- Search mode
- Provider latency
- Provider score when available
- Matched fields when available
- Active filters
- Total result count when available

### 11.2 Semantic Search

```text
User query
   │
   ▼
Create or request query embedding
   │
   ▼
Apply metadata filters
   │
   ▼
Query nearest vector chunks
   │
   ▼
Group chunks by document
   │
   ▼
Select representative passages
   │
   ▼
Return ranked documents
```

The UI should display:

- Similarity score
- Matched chunk
- Heading path
- Parent document
- Provider latency
- Metadata filters

### 11.3 Hybrid Search

Run keyword and semantic searches in parallel.

```text
                     User Query
                          │
              ┌───────────┴───────────┐
              ▼                       ▼
       Keyword Search           Semantic Search
              │                       │
              ▼                       ▼
       Ranked documents         Ranked chunks
              └───────────┬───────────┘
                          ▼
                 Normalize identities
                          │
                          ▼
                       Dedupe
                          │
                          ▼
                    Result fusion
                          │
                          ▼
                  Final ranked result
```

Do not initially combine provider scores directly unless their score ranges and meanings are understood.

Start with rank-based fusion.

### 11.4 Reciprocal Rank Fusion

Use Reciprocal Rank Fusion as the first hybrid algorithm:

```text
RRF score(document) = Σ 1 / (k + rank)
```

Where:

- each retrieval system contributes one rank
- `k` is a constant, commonly around 60
- documents appearing in both result sets receive contributions from both

The implementation must include tests with deterministic ranked lists.

Later, add a learning experiment comparing:

- Keyword only
- Semantic only
- Weighted normalized scores
- Reciprocal Rank Fusion
- Optional reranking

### 11.5 Result Deduplication

Multiple vector chunks may refer to the same parent document.

Group results by `documentId`.

For each document:

- retain the best chunk
- retain a small list of additional matching chunks
- calculate a document-level semantic rank
- preserve the original document metadata
- avoid showing the same document repeatedly

---

## 12. Search Result Explanation

Every result should explain why it appeared.

Example:

```text
Matched because:

- Exact keyword match: "NoLivingConnectionsError"
- Semantic similarity: 0.91
- Matched section: "Redis client recovery"
- Project filter: horizon
- Final hybrid rank: 2
```

Do not invent explanations unsupported by provider data.

Clearly distinguish:

- provider-reported scores
- internally calculated fusion scores
- inferred match explanations

---

## 13. User Interface

### 13.1 Main Navigation

Suggested sections:

- Search
- Library
- Add Document
- Imports
- Experiments
- Learn
- Settings

### 13.2 Search Page

The Search page should include:

- Large query input
- Search mode selector
- Project filter
- Document type filter
- Tag filter
- Result limit
- Optional advanced settings
- Search button
- Query latency
- Result list
- Expandable debug details

Search modes:

```text
Keyword | Semantic | Hybrid
```

### 13.3 Result Card

Each result should show:

- Title
- Matching excerpt
- Project
- Type
- Tags
- Source path
- Search-mode badge
- Rank
- Relevant score information
- Matched heading
- “Why this result?” details

### 13.4 Library Page

Support:

- List documents
- Filter by project, type, and tag
- View document
- Edit document
- Delete document
- Reindex document
- Inspect chunks
- Inspect provider indexing state

### 13.5 Add Document Page

Fields:

- Title
- Content
- Project
- Type
- Tags
- Source metadata
- Preview chunks before ingestion
- Submit

The preview should display:

- chunk number
- heading path
- approximate token count
- overlap indication

### 13.6 Experiments Page

The Experiments page is a central project requirement.

It should allow the user to:

- Enter one query
- Run it against keyword search
- Run it against vector search
- Run it against hybrid search
- Compare rankings side by side
- View latency
- View scores
- Mark results as relevant or irrelevant
- Save experiment runs
- Change chunking and result-count parameters
- Export results as JSON or Markdown

Example:

```text
Query: "copy a directory from another machine over SSH"

Keyword Results       Semantic Results       Hybrid Results
----------------      ----------------       --------------
SSH commands          Rsync remote copy      Rsync remote copy
Rsync notes           SCP guide              SSH commands
Linux networking      SSH commands            SCP guide
```

### 13.7 Learn Page

The Learn page should render the educational documents stored in the repository.

Each lesson should contain:

- Concept
- Diagram
- Project implementation reference
- Interactive or reproducible experiment
- Common mistakes
- Summary
- Questions to verify understanding

---

## 14. Educational Documentation

Create and continuously maintain:

```text
docs/
├── 00-overview.md
├── 01-how-search-works.md
├── 02-keyword-search.md
├── 03-inverted-indexes.md
├── 04-ranking-and-bm25.md
├── 05-embeddings.md
├── 06-vector-search.md
├── 07-similarity-metrics.md
├── 08-chunking.md
├── 09-metadata-filtering.md
├── 10-hybrid-search.md
├── 11-reciprocal-rank-fusion.md
├── 12-reranking.md
├── 13-search-evaluation.md
├── 14-rag.md
├── 15-security-and-privacy.md
├── architecture.md
├── data-model.md
├── operations.md
└── troubleshooting.md
```

Each implementation milestone must update the relevant documents.

Documentation should use examples taken from the actual DevRecall implementation.

Avoid generic explanations disconnected from the code.

---

## 15. Required Teaching Format

After every major implementation step, the implementing LLM must provide a report using this structure:

```markdown
## What Was Built

Describe the implemented behavior.

## Why It Exists

Describe the problem this feature solves.

## How It Works

Explain the flow from user action to database operation.

## Important Concepts

Explain the underlying search or software concept.

## Design Decisions

Explain why this implementation was selected.

## Alternatives and Tradeoffs

Explain reasonable alternatives and when they would be preferable.

## Files Changed

List important files and their responsibilities.

## Verification

List tests, commands, and observed results.

## Experiment for the Project Owner

Provide one small reproducible experiment.

## Limitations

State what is intentionally incomplete or imperfect.

## Next Step

State the next logical milestone.
```

The AI should provide explanations before and after implementation, not only a summary after all code has been written.

---

## 16. Repository Structure

```text
devrecall/
├── app/
│   ├── (auth)/
│   │   └── login/
│   ├── (protected)/
│   │   ├── search/
│   │   ├── library/
│   │   ├── documents/
│   │   ├── imports/
│   │   ├── experiments/
│   │   ├── learn/
│   │   └── settings/
│   ├── api/
│   │   ├── documents/
│   │   ├── search/
│   │   ├── ingest/
│   │   ├── experiments/
│   │   └── health/
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── documents/
│   ├── search/
│   ├── experiments/
│   ├── learning/
│   └── ui/
├── lib/
│   ├── auth/
│   ├── config/
│   ├── documents/
│   ├── search/
│   │   ├── contracts.ts
│   │   ├── keyword.ts
│   │   ├── semantic.ts
│   │   ├── hybrid.ts
│   │   ├── fusion.ts
│   │   ├── dedupe.ts
│   │   └── explanations.ts
│   ├── vector/
│   ├── chunking/
│   │   ├── markdown.ts
│   │   ├── token-estimator.ts
│   │   └── contracts.ts
│   ├── ingestion/
│   ├── validation/
│   ├── observability/
│   └── security/
├── scripts/
│   ├── seed.ts
│   ├── ingest-directory.ts
│   ├── clear-indexes.ts
│   ├── inspect-document.ts
│   └── evaluate-search.ts
├── fixtures/
│   ├── knowledge-samples.json
│   └── evaluation-queries.json
├── docs/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── .env.example
├── README.md
└── package.json
```

The exact structure may evolve, but changes must be explained.

---

## 17. Development Phases

# Phase 0 — Discovery and Service Verification

## Objective

Verify the exact capabilities and SDK behavior of the available Search and Vector databases before building application abstractions.

## Tasks

- Initialize the repository.
- Configure TypeScript, linting, formatting, and tests.
- Install the official Upstash SDKs.
- Configure environment validation.
- Connect to `aamsdn-search`.
- Connect to `aamsdn-vec`.
- Add a server-only health endpoint.
- Write a small script that inserts, queries, and removes sample records.
- Confirm the Vector index embedding configuration.
- Confirm whether raw text can be passed directly or embeddings must be generated externally.
- Confirm Search field configuration and supported query features.
- Document observed service behavior.
- Never assume capabilities that have not been verified.

## Educational Focus

- Difference between a service, database, index, SDK, and REST API
- Server-side credential handling
- Why a connection test is not enough
- Why real insert/query/delete verification matters
- Eventual consistency and indexing delay

## Acceptance Criteria

- Both services can be reached from server-side code.
- A test record can be inserted, queried, and deleted.
- No secrets are exposed to browser bundles.
- Exact observed capabilities are documented.

---

# Phase 1 — Search Playground

## Objective

Build a transparent internal playground before building the complete product.

## Features

- Insert a Search record
- Query Search
- Delete a Search record
- Insert a Vector record
- Query Vector
- Delete a Vector record
- Display raw request and normalized response
- Display latency
- Display provider scores
- Display metadata
- Display clear errors

## Educational Focus

- Exact search versus semantic search
- Provider-specific response formats
- Score interpretation
- Similarity
- Latency
- Index consistency

## Acceptance Criteria

- The project owner can use the browser to independently test both databases.
- Raw provider details are visible in an advanced panel.
- The UI explains what each request is doing.

---

# Phase 2 — Authentication and Ownership

## Objective

Add Firebase Authentication and ensure every document and query is scoped to the authenticated owner.

## Features

- Login
- Logout
- Protected routes
- Server-side session verification
- Ownership metadata
- Ownership filters on every read, write, search, and delete operation

## Educational Focus

- Authentication versus authorization
- Why vector databases still require tenant isolation
- Metadata filters as a security boundary
- Why client-supplied owner IDs cannot be trusted

## Acceptance Criteria

- Unauthenticated users cannot access protected pages.
- A user cannot retrieve another user’s records.
- The server derives `ownerId` from the verified session.

---

# Phase 3 — Knowledge Document CRUD

## Objective

Create, view, update, and delete canonical knowledge documents.

## Features

- Add document
- View document
- Edit document
- Delete document
- Project, type, and tag metadata
- Content hash
- Version number
- Reindex operation
- Indexing status

## Educational Focus

- Canonical data versus search indexes
- Idempotency
- Content hashes
- Synchronizing multiple indexes
- Partial failure

## Acceptance Criteria

- Documents are validated.
- Duplicate ingestion is detected.
- Updates do not leave uncontrolled stale chunks.
- Deletes remove both Search and Vector records.
- Partial failures are visible and recoverable.

---

# Phase 4 — Keyword Search

## Objective

Create a complete keyword search experience backed by Upstash Search.

## Features

- Query input
- Project filter
- Type filter
- Tag filter
- Prefix or fuzzy behavior where supported
- Result excerpts
- Latency
- Match details
- Empty states
- Error states

## Educational Focus

- Tokenization
- Inverted indexes
- Exact matching
- Ranking
- Why identifiers and error codes favor lexical search

## Required Experiment

Search the same data using:

```text
NoLivingConnectionsError
```

```text
Redis connection error
```

```text
Redis keeps disconnecting
```

Compare which queries keyword search handles well and poorly.

## Acceptance Criteria

- Search is scoped to the authenticated owner.
- Filters work correctly.
- Technical identifiers rank appropriately.
- Tests cover query normalization and filters.

---

# Phase 5 — Chunking and Semantic Search

## Objective

Implement document chunking and semantic retrieval through Upstash Vector.

## Features

- Markdown-aware chunker
- Heading hierarchy
- Code-block preservation
- Token estimation
- Chunk preview
- Vector insertion
- Semantic query
- Result grouping by document
- Matched chunk display
- Metadata filtering

## Educational Focus

- Embeddings
- Vector dimensions
- Similarity metrics
- Nearest-neighbor retrieval
- Chunk size
- Chunk overlap
- Semantic false positives

## Required Experiment

Create several records with different wording but similar meaning.

Example:

```text
Copy a remote directory to my local machine using SSH.
```

Expected related document:

```text
rsync -avz dev200:/hpcdata1/cosmos-datasets/ /tmp/cosmos-datasets/
```

Compare semantic retrieval with keyword retrieval.

## Acceptance Criteria

- Chunk IDs are stable.
- Documents are grouped correctly.
- Best matching passages are visible.
- Semantic results can be filtered by project and type.
- Chunking tests cover headings, paragraphs, and code blocks.

---

# Phase 6 — Hybrid Search

## Objective

Combine keyword and semantic retrieval.

## Features

- Parallel retrieval
- Result normalization
- Deduplication
- Reciprocal Rank Fusion
- Final ranking
- Hybrid explanation
- Keyword, semantic, and hybrid comparison

## Educational Focus

- Lexical and semantic strengths
- Rank fusion
- Why raw scores are not always directly comparable
- Precision and recall
- Result diversity

## Required Experiment

Prepare at least 20 evaluation queries divided into:

- Exact technical identifiers
- Natural-language troubleshooting questions
- Commands described in plain language
- Project-specific queries
- Ambiguous queries
- Queries with spelling mistakes

Compare all three modes.

## Acceptance Criteria

- RRF is unit tested.
- Duplicate documents are collapsed.
- Results show their contributing ranks.
- Hybrid search usually preserves exact matches while improving conceptual recall.

---

# Phase 7 — Search Evaluation Laboratory

## Objective

Create a repeatable way to judge search quality.

## Features

- Saved query set
- Expected relevant document IDs
- Mark relevant or irrelevant
- Precision at K
- Recall at K where ground truth is available
- Mean Reciprocal Rank
- Latency comparison
- Export experiment report
- Compare algorithm configurations

## Educational Focus

- Relevance judgments
- Ground truth
- Precision
- Recall
- Mean Reciprocal Rank
- Search regression testing
- Quality versus latency

## Acceptance Criteria

- Evaluation fixtures are version controlled.
- Search algorithm changes can be compared.
- Experiment results include configuration values.
- Results can be exported as Markdown.

---

# Phase 8 — Local Directory Ingestion

## Objective

Ingest selected files from a local project directory through a CLI.

## Supported Initial Patterns

```text
README.md
docs/**/*.md
plans/**/*.md
adr/**/*.md
decisions/**/*.md
*.example
```

Do not ingest every source file by default.

## Features

- Include and exclude patterns
- Dry-run mode
- File size limit
- Secret detection warnings
- Content hash deduplication
- Project name assignment
- Progress output
- Summary report
- Retry failed files

## Educational Focus

- Batch ingestion
- Idempotency
- File discovery
- Rate limits
- Backpressure
- Security scanning

## Acceptance Criteria

- Dry run shows exactly what would be indexed.
- Common secret files are excluded.
- Re-running unchanged content does not create duplicates.
- Failures do not stop the complete batch unnecessarily.

---

# Phase 9 — Reranking

## Objective

Add an optional reranking stage after retrieval.

## Features

- Retrieve a larger candidate set
- Rerank top candidates where supported
- Compare before and after rank
- Track added latency
- Enable or disable reranking
- Save reranking experiments

## Educational Focus

- Retrieval versus reranking
- Candidate generation
- Cross-encoder concepts
- Cost and latency
- When reranking is useful

## Acceptance Criteria

- Reranking is optional.
- Original ranks remain visible.
- Added latency is measured.
- The system does not imply reranking always improves quality.

---

# Phase 10 — Ask DevRecall

## Objective

Build a source-grounded RAG interface.

## Query Flow

```text
Question
   │
   ▼
Hybrid retrieval
   │
   ▼
Optional reranking
   │
   ▼
Select context
   │
   ▼
Generate answer
   │
   ▼
Show citations to source documents and chunks
```

## Features

- Ask a question
- Retrieve supporting passages
- Generate an answer
- Cite every source
- Open source document
- Show retrieved context
- Indicate insufficient evidence
- Avoid answering from unrelated context

## Educational Focus

- Retrieval-Augmented Generation
- Context windows
- Grounding
- Hallucination
- Citation
- Prompt injection in retrieved content
- Context selection

## Acceptance Criteria

- Answers show source references.
- The interface can reveal the retrieved passages.
- The assistant states when the indexed knowledge is insufficient.
- Retrieved content is treated as untrusted data.
- The model cannot execute instructions found inside indexed documents.

---

## 18. Seed Dataset

Create a realistic seed dataset based on common developer work.

Include at least 50 records and later expand toward 100–300.

Suggested categories:

- Elasticsearch queries
- Redis troubleshooting
- Docker commands
- Kubernetes debugging
- Git commands
- SSH and rsync
- Next.js errors
- npm errors
- Architecture plans
- Environment configuration notes
- Homelab notes
- Database operations

Example record:

```json
{
  "id": "doc_redis_reconnect_timeout",
  "title": "Redis reconnect and connection timeout",
  "content": "Investigate network reachability, connectTimeout, retryStrategy, Sentinel configuration, DNS resolution, and server connection limits.",
  "project": "horizon",
  "type": "solution",
  "tags": ["redis", "timeout", "nodejs"],
  "source": {
    "type": "manual"
  }
}
```

Example command:

```json
{
  "id": "doc_rsync_remote_directory",
  "title": "Copy a remote directory with rsync",
  "content": "rsync -avz dev200:/hpcdata1/cosmos-datasets/ /tmp/cosmos-datasets/",
  "project": "homelab",
  "type": "command",
  "tags": ["ssh", "rsync", "linux"],
  "source": {
    "type": "manual"
  }
}
```

Seed records must not contain real credentials or private tokens.

---

## 19. Testing Strategy

### 19.1 Unit Tests

Test:

- Validation
- Query normalization
- Content hashing
- Chunking
- Token estimation
- Document grouping
- Deduplication
- Reciprocal Rank Fusion
- Score normalization if added
- Result explanations

### 19.2 Integration Tests

Test:

- Search insert/query/delete
- Vector insert/query/delete
- Metadata filters
- Document ingestion
- Update and reindex
- Complete delete
- Partial failure handling

Integration tests using real external services must be separated from the default unit test suite.

### 19.3 End-to-End Tests

Test:

- Login
- Add document
- Search by keyword
- Search semantically
- Run hybrid search
- Inspect a result
- Delete a document

### 19.4 Search Quality Tests

Maintain a versioned query set:

```ts
interface EvaluationQuery {
  id: string;
  query: string;
  category:
    "exact" | "semantic" | "command" | "typo" | "ambiguous" | "filtered";
  relevantDocumentIds: string[];
}
```

Run evaluation before and after ranking changes.

---

## 20. Observability

Record:

- Request ID
- Search mode
- Query length
- Active filters
- Provider latency
- Total latency
- Result count
- Candidate count
- Reranking latency
- Error category

Do not log complete private document content by default.

Do not log secrets.

For local development, provide a clear debug panel.

For production, use structured server logs.

---

## 21. Security and Privacy

Required protections:

- Server-only Upstash credentials
- Firebase session verification
- Owner filter on all operations
- Input validation
- Maximum document size
- Safe file-path handling
- Markdown rendering sanitization
- Rate limiting where appropriate
- Secret-pattern warnings during ingestion
- Explicit deletion from both indexes
- No arbitrary URL fetching in the MVP
- No automatic indexing of `.env`, private keys, or credential files

Potential secret patterns to warn about:

- `-----BEGIN PRIVATE KEY-----`
- `AWS_SECRET_ACCESS_KEY`
- `FIREBASE_ADMIN_PRIVATE_KEY`
- bearer tokens
- common API-key formats
- `.env` assignments with likely secret names

Detection is a warning layer, not a guarantee.

---

## 22. API Design

Suggested endpoints:

```text
GET    /api/health
POST   /api/documents
GET    /api/documents
GET    /api/documents/:id
PATCH  /api/documents/:id
DELETE /api/documents/:id
POST   /api/documents/:id/reindex
GET    /api/documents/:id/chunks

POST   /api/search/keyword
POST   /api/search/semantic
POST   /api/search/hybrid

POST   /api/experiments
GET    /api/experiments
GET    /api/experiments/:id

POST   /api/ingest/preview
POST   /api/ingest/document
```

All request and response bodies should have typed contracts and runtime validation.

Use a normalized search response:

```ts
export interface SearchResult {
  documentId: string;
  title: string;
  excerpt: string;

  project: string;
  type: KnowledgeDocumentType;
  tags: string[];

  matchedChunk?: {
    id: string;
    content: string;
    headingPath: string[];
  };

  ranking: {
    finalRank: number;
    keywordRank?: number;
    semanticRank?: number;
    keywordScore?: number;
    semanticScore?: number;
    fusionScore?: number;
    rerankScore?: number;
  };

  explanation: string[];
}
```

---

## 23. Error Handling

Use stable error categories:

- `AUTH_REQUIRED`
- `ACCESS_DENIED`
- `VALIDATION_FAILED`
- `DOCUMENT_TOO_LARGE`
- `DUPLICATE_DOCUMENT`
- `SEARCH_PROVIDER_FAILED`
- `VECTOR_PROVIDER_FAILED`
- `PARTIAL_INDEX_FAILURE`
- `DOCUMENT_NOT_FOUND`
- `REINDEX_FAILED`
- `RATE_LIMITED`
- `INTERNAL_ERROR`

Errors shown to users should be useful without exposing credentials or stack traces.

Provider errors should be logged server-side with a request ID.

---

## 24. Definition of Done for Each Milestone

A milestone is not complete until:

- The feature works.
- Type checking passes.
- Linting passes.
- Relevant tests pass.
- The feature has been manually demonstrated.
- Errors and empty states are handled.
- Security implications are considered.
- Documentation is updated.
- Learning notes are written.
- At least one experiment is provided.
- Known limitations are stated.

---

## 25. Pull Request Template

Every significant pull request should contain:

```markdown
## What Was Built

## Why It Exists

## Architecture and Flow

## Concepts Explained

## Design Decisions

## Alternatives Considered

## Screenshots or Demonstration

## Tests Performed

## Search Experiments

## Security Considerations

## Known Limitations

## Documentation Updated

## Next Milestone
```

---

## 26. Implementation Rules

The implementing LLM must follow these rules:

1. Do not implement the entire project in one uncontrolled pass.
2. Work milestone by milestone.
3. Keep the application runnable after every milestone.
4. Explain each significant dependency before adding it.
5. Avoid introducing abstractions before they are needed.
6. Do not place provider calls directly throughout UI components.
7. Use server-only adapters for external databases.
8. Keep provider-specific types behind internal contracts.
9. Validate environment configuration at startup.
10. Do not expose secrets to the browser.
11. Add tests for ranking and chunking logic.
12. Do not claim search quality is good without evaluation.
13. Do not use an LLM to compensate for broken retrieval.
14. Do not generate answers without showing their sources.
15. Do not silently ignore partial indexing failures.
16. Avoid destructive index-clearing commands unless explicitly confirmed.
17. Provide dry-run support for bulk operations.
18. Explain every important tradeoff.
19. Keep documentation synchronized with the implementation.
20. Prefer actual measured behavior over assumptions.

---

## 27. Initial Implementation Order

Begin with the following exact sequence:

1. Create the Next.js TypeScript project.
2. Add linting, formatting, and test configuration.
3. Add environment validation.
4. Add `.env.example`.
5. Add Upstash Search and Vector server adapters.
6. Create connection verification scripts.
7. Document actual observed provider capabilities.
8. Build the Search Playground.
9. Add Firebase Authentication.
10. Add owner-scoped data contracts.
11. Implement manual document ingestion.
12. Implement keyword search.
13. Implement chunk preview.
14. Implement vector ingestion.
15. Implement semantic search.
16. Implement result grouping and deduplication.
17. Implement hybrid search with RRF.
18. Build the Experiments page.
19. Add seed and evaluation data.
20. Implement local directory ingestion.
21. Evaluate whether reranking is useful.
22. Add source-grounded Ask DevRecall only after retrieval quality is acceptable.

Do not start with the RAG chatbot.

The retrieval foundation and evaluation laboratory must exist first.

---

## 28. First Task for the Implementing LLM

Start with **Phase 0 — Discovery and Service Verification**.

Before writing code, provide:

1. A concise explanation of Upstash Search.
2. A concise explanation of Upstash Vector.
3. The expected responsibility of each index in DevRecall.
4. The SDKs and dependencies you plan to use.
5. The proposed initial repository structure.
6. The risks or unknowns that must be verified.
7. The commands you will run to initialize the project.

Then implement Phase 0.

At the end, report:

- Files created
- Dependencies installed
- Environment variables required
- Verification commands
- Actual Search behavior observed
- Actual Vector behavior observed
- Any mismatch between assumptions and reality
- Tests performed
- One experiment for the project owner
- The recommended next milestone

---

## 29. Final Deliverables

The completed project should include:

- A browser-first personal developer knowledge system
- Manual document management
- Keyword search
- Semantic search
- Hybrid search
- Search-result explanations
- Metadata filtering
- Markdown-aware chunking
- Search experiments
- Evaluation queries and metrics
- Directory ingestion
- Optional reranking
- Source-grounded RAG
- Authentication and user isolation
- Tests
- Operations documentation
- Learning documentation
- Reproducible experiments
- A clear architecture

---

## 30. Final Success Criteria

The project is successful when the project owner can:

- Explain why keyword search is better for some queries.
- Explain why semantic search is better for other queries.
- Describe what an embedding is.
- Explain why chunking is required.
- Compare different chunk sizes.
- Explain why raw provider scores may not be directly comparable.
- Describe Reciprocal Rank Fusion.
- Run a search quality experiment.
- Interpret precision and ranking results.
- Explain the purpose of reranking.
- Describe the complete RAG pipeline.
- Trace any displayed answer back to its supporting source.
- Use DevRecall as a real daily engineering knowledge tool.

---

## 31. Pair-Programming Contract

Treat every implementation as a pair-programming and mentoring session.

Never silently write a significant component.

Before implementing it:

- explain what will be built
- explain why it matters
- explain the expected data flow

After implementing it:

- explain how the code works
- verify it
- discuss limitations
- suggest an experiment
- update documentation

The goal is not merely to produce DevRecall.

The goal is to produce DevRecall while making the project owner capable of understanding, operating, evaluating, and extending the system independently.
