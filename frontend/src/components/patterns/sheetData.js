// Content imported from the "System Design Patterns Cheat Sheet" whiteboard.
// Pure data: the Patterns components render and quiz on it.

export const HEADLINE = "Add a pattern only when a bottleneck demands it.";

export const INTERVIEW_FLOW = "Requirements → Entities and API → High-level design → Deep dives (apply the patterns)";

// ---------- building blocks ----------

export const BLOCKS = [
  { id: "gateway", name: "Client → Gateway / LB", short: "Routing, auth, rate limiting" },
  { id: "services", name: "Stateless services", short: "Scale horizontally behind the LB" },
  { id: "queue", name: "Queue / stream", short: "Kafka, SQS: async work" },
  { id: "cache", name: "Cache", short: "Redis, CDN: hot reads" },
  { id: "database", name: "Database", short: "SQL by default, NoSQL at scale" },
  { id: "storage", name: "Object storage + CDN", short: "S3: files, media, static assets" },
];

// ---------- patterns ----------
// blocks: which building blocks the sheet connects to this pattern.
// labs: existing lab tabs that let you try the idea hands-on.

export const PATTERNS = [
  {
    id: "realtime",
    name: "Real-time updates",
    trigger: "Do clients need live updates without refreshing?",
    approaches: [
      "Polling → long polling → SSE (one-way) → WebSockets (two-way)",
      "Fan out via pub/sub; push for normal users, pull for huge accounts",
    ],
    blocks: ["gateway"],
    labs: [{ tab: "networking", label: "Networking lab" }],
  },
  {
    id: "multistep",
    name: "Multi-step processes",
    trigger: "Does one action span several services or steps?",
    approaches: [
      "Saga: local transactions plus compensating actions; orchestration or choreography",
      "Workflow engine (Temporal, Step Functions) for durability; make every step idempotent",
    ],
    blocks: ["services", "queue"],
    labs: [{ tab: "api", label: "API Design lab (idempotency)" }],
  },
  {
    id: "longrunning",
    name: "Long-running tasks",
    trigger: "Is any task too slow to finish within a request?",
    approaches: [
      "Return a job ID immediately; queue the work; a worker pool processes it",
      "Status via polling or webhooks; retries with backoff, dead-letter queue, checkpoints",
    ],
    blocks: ["queue"],
    labs: [{ tab: "networking", label: "Networking lab (retries)" }],
  },
  {
    id: "reads",
    name: "Scaling reads",
    trigger: "Is read traffic far above what the DB can handle?",
    approaches: [
      "Index and optimize queries → read replicas → cache (cache-aside, TTLs, stampede control)",
      "Denormalize or precompute for extremes; accept eventual consistency",
    ],
    blocks: ["cache", "database"],
    labs: [
      { tab: "caching", label: "Caching lab" },
      { tab: "data", label: "Data Modeling lab" },
    ],
  },
  {
    id: "writes",
    name: "Scaling writes",
    trigger: "Is write volume or one hot key overwhelming a node?",
    approaches: [
      "Shard on an evenly spreading key; avoid hot partitions (split hot keys)",
      "Buffer bursts with a queue or log; batch writes; use write-optimized stores (LSM)",
    ],
    blocks: ["database"],
    labs: [
      { tab: "sharding", label: "Sharding lab" },
      { tab: "ring", label: "Consistent Hashing lab" },
    ],
  },
  {
    id: "contention",
    name: "Dealing with contention",
    trigger: "Are many users racing for the same row or seat?",
    approaches: [
      "Transactions with row locks, optimistic versioning, or atomic updates (WHERE stock > 0)",
      "Distributed locks or 2PC across nodes; reserve with an expiry (ticket booking)",
    ],
    blocks: ["database"],
    labs: [{ tab: "cap", label: "CAP lab (booking stays consistent)" }],
  },
  {
    id: "blobs",
    name: "Handling large blobs",
    trigger: "Do users upload or download big files?",
    approaches: [
      "Blobs in object storage, metadata in the DB; never route files through app servers",
      "Pre-signed URLs, chunked and resumable uploads, CDN delivery, completion events",
    ],
    blocks: ["storage"],
    labs: [],
  },
];

export const patternById = Object.fromEntries(PATTERNS.map((p) => [p.id, p]));

// "How the patterns connect": one pattern's approach tends to pull in another.
export const PATTERN_LINKS = [
  { from: "writes", to: "contention", why: "hot rows collide" },
  { from: "contention", to: "multistep", why: "holds span steps" },
  { from: "multistep", to: "longrunning", why: "slow steps go async" },
  { from: "writes", to: "reads", why: "replicate to read side" },
  { from: "multistep", to: "realtime", why: "push step status" },
  { from: "blobs", to: "longrunning", why: "post-upload processing" },
  { from: "realtime", to: "reads", why: "pub/sub invalidates caches" },
];

// "How the blocks connect": the reference architecture.
export const ARCH = {
  nodes: {
    client: ["Client", "Web, mobile", 90, 150],
    gateway: ["Gateway / LB", "Auth, routing", 270, 150],
    services: ["Services", "Stateless logic", 450, 150],
    cache: ["Cache", "Redis, hot reads", 660, 40],
    database: ["Database", "+ read replicas", 660, 115],
    queue: ["Queue / stream", "Buffers work", 660, 190],
    workers: ["Workers", "Consume the queue", 860, 190],
    storage: ["Object storage", "+ CDN", 660, 265],
  },
  edges: [
    ["client", "gateway"],
    ["gateway", "services"],
    ["services", "cache"],
    ["services", "database"],
    ["services", "queue"],
    ["services", "storage"],
    ["queue", "workers"],
    ["workers", "database"],
  ],
  caption:
    "Reads try the cache first, then the database. Writes go straight to the database or onto a queue; workers drain the queue and write results back. Large files skip the services via pre-signed URLs to object storage.",
};

// ---------- interview stages ----------

export const STAGES = [
  {
    id: "requirements",
    name: "1. Requirements",
    qa: [
      ["Core features (top 3–4)?", "Pick the 3–4 that define the product; confirm with the interviewer and write them down."],
      ["What is out of scope?", "Name what you're skipping (analytics, admin tools, payments) so the scope is explicit."],
      ["Scale: users and QPS?", "Estimate DAU, then QPS ≈ DAU × actions per day ÷ 86,400. Plan for peak at roughly 2–5× average."],
      ["Read-heavy or write-heavy?", "State the ratio (for example 100:1 reads). It drives caching, replicas and sharding."],
      ["Latency target?", "Interactive paths: under about 200 ms. Background work can take seconds to minutes."],
      ["Availability or consistency first?", "Feeds and search: availability, eventual consistency. Payments, inventory, booking: strong consistency."],
      ["How durable must data be?", "Money, orders, user content: never lose it (replication, backups). Caches and derived data can be rebuilt."],
    ],
  },
  {
    id: "entities",
    name: "2. Entities and API",
    qa: [
      ["What are the core entities?", "The nouns in your features (User, Post, Order). Keep it to 3–6."],
      ["How do they relate?", "Note one-to-many and many-to-many links, and which side holds the foreign key."],
      ["Which endpoint serves each feature?", "One endpoint per feature, such as POST /orders and GET /orders/{id}: verbs in the method, nouns in the path."],
      ["Who calls it, client or service?", "Client-facing: REST with JSON. Internal service-to-service: gRPC or events."],
      ["What needs auth?", "Take the user's identity from the token or session, never from the request body."],
      ["Pagination or idempotency needed?", "Cursor pagination for lists. Idempotency keys on any write that may be retried (payments, orders)."],
    ],
  },
  {
    id: "hld",
    name: "3. High-level design",
    qa: [
      ["Simplest design that works?", "Client → gateway → one service → one database. Add pieces only when a requirement forces it."],
      ["SQL or NoSQL, and why?", "Default to SQL (relations, transactions). NoSQL for huge scale, flexible schema or simple key access."],
      ["What does each service own?", "Each owns its data and API; others go through it. Split by feature only if scale or teams demand it."],
      ["Cache, queue or blob store needed?", "Cache for hot reads, queue for async or spiky work, blob store for files and media."],
      ["Walk every API call end to end", "Trace request → services → data → response for each endpoint, and fix gaps in the diagram."],
      ["Does it meet each requirement?", "Check every functional requirement and every target (scale, latency) against the diagram."],
    ],
  },
  {
    id: "deepdives",
    name: "4. Deep dives",
    qa: [
      ["What is the biggest bottleneck?", "Usually the database at your stated read/write ratio. Do the math, then pick the matching pattern."],
      ["What breaks if a service dies?", "Replicate, add health checks and retries, and degrade gracefully (serve stale cache, queue writes)."],
      ["Where can data go stale or collide?", "Cached or replicated reads can lag; concurrent writes to one row collide. Use TTLs, versioning, locks."],
      ["Which triggers apply?", "Walk the trigger table and apply a pattern only where it solves a real requirement."],
      ["How do we monitor and recover?", "Track latency, error rate, queue depth and replica lag; alert on them; keep backups and a failover plan."],
      ["What tradeoff did I just accept?", "Say it out loud: cache = faster reads but stale data; async = lower latency but eventual completion."],
    ],
  },
];

export const STAGE_NOTE = "Deep dives often send you back to step 3: update the diagram whenever a pattern changes the design.";

// ---------- worked examples ----------
// nodes: id → [title, subtitle, cx, cy, w?, h?] in a 1352 × 360 viewBox.
// steps: n = nodes revealed, e = edge indexes revealed, h = nodes highlighted, p = pattern id.
// table: [stage, question, decision, pattern id?]

export const EXAMPLES = [
  {
    id: "url",
    name: "URL shortener",
    focus: "read-heavy",
    nodes: {
      r: ["Goal: ~1,200 QPS (peak ~5k) · reads ≫ writes · redirect < 100 ms · availability over consistency", "", 676, 28, 1180, 36],
      c: ["Client", "browser", 110, 200],
      s: ["App service", "behind a LB", 480, 200],
      d: ["Database", "code → longUrl", 850, 200],
      k: ["ID counter", "Redis, base62", 480, 320],
      ca: ["Cache", "Redis, cache-aside", 850, 100],
      cdn: ["CDN", "popular links", 110, 100],
      rp: ["Read replicas", "fallback reads", 1150, 200],
    },
    edges: [
      ["c", "s", "POST /urls · GET /{code}"],
      ["s", "d", "read / write"],
      ["s", "k", "next ID"],
      ["s", "ca", "check first"],
      ["c", "cdn", "redirect request"],
      ["cdn", "s", "miss"],
      ["d", "rp", "replicate"],
    ],
    steps: [
      { t: "1. Requirements", d: "Two features: create a short URL and redirect to the long one. Out of scope: analytics, custom domains. Reads dominate, so design for reads.", n: ["r"] },
      { t: "2. API", d: "POST /urls {longUrl} returns a short URL. GET /{code} returns a 302 redirect (302 keeps links changeable; 301 gets cached by browsers).", n: ["c", "s"], e: [0] },
      { t: "3. Simplest design", d: "A key-value lookup: code → longUrl. No joins, so SQL or NoSQL both work. Start with one database.", n: ["d"], e: [1] },
      { t: "3. Unique codes", d: "Hashes and random codes collide. A counter + base62 gives unique 7-character codes (~3.5 trillion).", n: ["k"], e: [2] },
      { t: "4. Deep dive: the bottleneck", p: "reads", d: "Redirects are ~100x more frequent than creates. Check a Redis cache before the database; hot links follow a power law.", n: ["ca"], e: [3] },
      { t: "4. Deep dive: push reads to the edge", p: "reads", d: "A CDN serves the hottest links without touching the service. Misses fall through to the service.", n: ["cdn"], e: [4, 5] },
      { t: "4. Deep dive: failure and fallback", d: "Read replicas absorb cache misses. Each server reserves ~1,000 IDs from the counter, so it keeps serving if the counter blips.", n: ["rp"], e: [6], h: ["k"] },
      { t: "5. Tradeoffs", d: "Cached links can go stale after an edit or delete (use a short TTL). Counter gaps are harmless. Availability beats strict consistency here.", h: ["ca", "k"] },
    ],
    table: [
      ["Requirements", "Core features?", "Create a short URL from a long one; redirect short → long. Out of scope: analytics, custom domains."],
      ["Requirements", "Scale and read/write ratio?", "~100M redirects/day ≈ 1,200 QPS (peak ~5k). Reads far outnumber writes, so design for reads."],
      ["Requirements", "Latency and consistency?", "Redirects under 100 ms. Availability over consistency: a new link can take a moment to spread."],
      ["Entities and API", "Entities?", "URL mapping (code, longUrl, createdAt, expiry). User only if links are tied to accounts."],
      ["Entities and API", "Endpoints?", "POST /urls {longUrl} → shortUrl, and GET /{code} → 302 redirect (302 keeps links changeable)."],
      ["High-level design", "Simplest design?", "Client → service → DB keyed by code. Pure key lookups, so SQL or NoSQL both work."],
      ["High-level design", "How do we make unique codes?", "Hashes and random codes collide; use a counter + base62 so every code is unique."],
      ["High-level design", "How long must a code be?", "7 base62 characters ≈ 3.5 trillion codes, far more than we will ever need."],
      ["Deep dive", "What is the bottleneck?", "Redirect reads. Cache-aside in Redis (hot links follow a power law), then CDN or replicas.", "reads"],
      ["Deep dive", "Is the counter a single point of failure?", "Each server reserves a block of ~1,000 IDs, so it keeps serving if the counter blips."],
      ["Deep dive", "What tradeoff did we accept?", "Cached links can go stale after edits or deletes (use a short TTL); counter gaps are harmless."],
    ],
  },
  {
    id: "tickets",
    name: "Ticket booking",
    focus: "contention and spikes",
    nodes: {
      r: ["Goal: ~50k seats, millions of users in minutes · never double-sell · browsing can be slightly stale", "", 676, 28, 1180, 36],
      c: ["Client", "web, mobile", 110, 200],
      g: ["Gateway / LB", "auth, rate limits", 330, 200],
      ev: ["Event service", "browse, seat map", 600, 120],
      bk: ["Booking service", "hold, book", 600, 280],
      db: ["SQL database", "seats, bookings", 900, 200],
      pay: ["Payment provider", "external", 900, 330],
      ca: ["Cache", "seat availability", 900, 80],
      push: ["Push channel", "SSE / WebSockets", 330, 90],
      wr: ["Waiting room", "admit N at a time", 330, 330],
    },
    edges: [
      ["c", "g", "API calls"],
      ["g", "ev", "browse"],
      ["g", "bk", "book"],
      ["ev", "db", "read seats"],
      ["bk", "db", "conditional update"],
      ["bk", "pay", "charge (idempotent)"],
      ["ev", "ca", "availability"],
      ["c", "wr", "queue up"],
      ["wr", "g", "admit N"],
      ["ev", "push", "seat changes"],
      ["push", "c", "live updates"],
    ],
    steps: [
      { t: "1. Requirements", d: "Browse events, view seats, book and pay. A hot on-sale sends millions of users at ~50k seats. Booking must be strongly consistent; browsing can be slightly stale.", n: ["r"] },
      { t: "2. API and entities", d: "GET /events/{id}/seats, POST /seats/{id}/hold, POST /bookings (with an idempotency key). Entities: Event, Seat, Booking, User.", n: ["c", "g"], e: [0] },
      { t: "3. Simplest design", d: "Split reads (event service) from writes (booking service), both on one SQL database: bookings need transactions and constraints.", n: ["ev", "bk", "db"], e: [1, 2, 3, 4] },
      { t: "4. Deep dive: double booking", p: "contention", d: "Conditional update: set status = held WHERE status = available, then check rows affected. Only one request can win a seat.", h: ["bk", "db"] },
      { t: "4. Deep dive: seat holds", p: "contention", d: "Checkout takes minutes, so do not hold a DB lock. Mark the seat held with an expiry (~10 min) and release it on timeout.", h: ["bk", "db"] },
      { t: "4. Deep dive: payment saga", p: "multistep", d: "hold → pay → confirm. If payment fails, release the hold. Idempotency keys make retries safe.", n: ["pay"], e: [5] },
      { t: "4. Deep dive: seat map reads", p: "reads", d: "Cache seat availability for a few seconds and serve static event info from a CDN. Slight staleness is fine because the hold is the real check.", n: ["ca"], e: [6] },
      { t: "4. Deep dive: live updates", p: "realtime", d: "Push seat changes over SSE or WebSockets so the map updates without refreshing. Polling every few seconds is the simple fallback.", n: ["push"], e: [9, 10] },
      { t: "4. Deep dive: flash crowd", d: "A virtual waiting room admits a fixed number of users at a time, protecting the booking service from overload.", n: ["wr"], e: [7, 8] },
      { t: "5. Tradeoffs", d: "Pending holds make some seats look taken. Strong consistency costs availability during a partition. Caching trades freshness for speed.", h: ["db", "bk"] },
    ],
    table: [
      ["Requirements", "Core features?", "Browse events, see the seat map, book a seat and pay. Out of scope: resale, recommendations."],
      ["Requirements", "Scale and spikes?", "A hot on-sale draws millions of users for ~50k seats within minutes. Design for the spike."],
      ["Requirements", "Consistency or availability?", "Booking: strong consistency (never double-sell). Browsing: a slightly stale seat map is fine."],
      ["Entities and API", "Entities?", "Event, Seat, Booking, User. A Seat belongs to an Event and carries a status."],
      ["Entities and API", "Endpoints?", "GET /events/{id}/seats, POST /seats/{id}/hold, POST /bookings (payment plus an idempotency key)."],
      ["High-level design", "Simplest design?", "Client → gateway → event service + booking service → SQL DB. Payments go to an external provider."],
      ["High-level design", "SQL or NoSQL?", "SQL: booking needs transactions and constraints, and the data is small and relational."],
      ["Deep dive", "How do we prevent double booking?", "Conditional update: set held WHERE status = available, then check rows affected.", "contention"],
      ["Deep dive", "Checkout takes minutes. Lock the row?", "No. Hold the seat with an expiry (~10 min) and release it on timeout.", "contention"],
      ["Deep dive", "How do we confirm payment safely?", "A saga: hold → pay → confirm; release the hold if payment fails; idempotent retries.", "multistep"],
      ["Deep dive", "Seat map reads at the spike?", "Cache seat availability for a few seconds; CDN for static event info.", "reads"],
      ["Deep dive", "Users want live seat updates?", "Push seat changes over SSE or WebSockets; polling every few seconds is the simple fallback.", "realtime"],
      ["Deep dive", "Flash crowd overloads booking?", "Virtual waiting room: admit a fixed number of users at a time to shed load."],
      ["Deep dive", "What tradeoff did we accept?", "Holds make some seats look taken while pending; strong consistency costs availability in a partition."],
    ],
  },
  {
    id: "video",
    name: "Video upload and streaming",
    focus: "big files, slow jobs",
    nodes: {
      r: ["Goal: ~1M uploads/day · files up to several GB · global playback · never lose an upload", "", 676, 28, 1180, 36],
      c: ["Client", "web, mobile", 110, 200],
      api: ["API service", "metadata + upload URLs", 400, 120],
      db: ["Metadata DB", "status, owner, title", 700, 120],
      st: ["Object storage", "raw + renditions", 400, 300],
      q: ["Queue", "upload complete", 700, 300],
      wk: ["Transcode workers", "per resolution", 980, 300],
      wf: ["Workflow engine", "multi-step pipeline", 1230, 300],
      cdn: ["CDN", "edge cache", 110, 330],
    },
    edges: [
      ["c", "api", "POST /videos"],
      ["api", "db", "metadata"],
      ["c", "st", "PUT chunks (pre-signed URL)"],
      ["st", "q", "upload complete"],
      ["q", "wk", "job"],
      ["wf", "wk", "orchestrates"],
      ["wk", "db", "status: ready"],
      ["st", "cdn", "segments"],
      ["cdn", "c", "HLS / DASH"],
    ],
    steps: [
      { t: "1. Requirements", d: "Upload and watch videos. Out of scope: recommendations, comments, live streaming. Files are huge, so availability and durability matter more than instant visibility.", n: ["r"] },
      { t: "2. API and entities", d: "POST /videos returns an upload URL; GET /videos/{id} returns status and a playback manifest. Entities: User, Video, renditions.", n: ["c", "api"], e: [0] },
      { t: "3. Simplest design", d: "Keep metadata (owner, title, status) in a database. The video bytes will not live here.", n: ["db"], e: [1] },
      { t: "4. Deep dive: direct upload", p: "blobs", d: "Clients upload straight to object storage with a pre-signed URL, so multi-GB files never pass through our servers.", n: ["st"], e: [2] },
      { t: "4. Deep dive: resumable uploads", p: "blobs", d: "Use chunked multipart upload with resume: if the connection drops, the client retries only the failed chunks.", h: ["st", "c"] },
      { t: "4. Deep dive: async processing", p: "longrunning", d: "Transcoding takes minutes. Do not block the request: an upload-complete event goes on a queue, workers process it, and status moves to ready.", n: ["q", "wk"], e: [3, 4, 6] },
      { t: "4. Deep dive: the pipeline", p: "multistep", d: "validate → transcode each resolution → thumbnails → publish. A workflow engine tracks state and retries steps.", n: ["wf"], e: [5] },
      { t: "4. Deep dive: failure handling", d: "Idempotent steps, retries with backoff, a dead-letter queue and a checkpoint per segment mean a crashed worker resumes instead of restarting.", h: ["q", "wk"] },
      { t: "4. Deep dive: telling the user", p: "realtime", d: "The client polls GET /videos/{id}, or we push a ready event over a webhook or SSE.", h: ["db", "c"] },
      { t: "4. Deep dive: playback", p: "reads", d: "Split video into small segments (HLS/DASH, adaptive bitrate) and cache them at CDN edges so playback starts fast worldwide.", n: ["cdn"], e: [7, 8] },
      { t: "5. Tradeoffs", d: "A delay before a video is playable, extra storage for several renditions, and CDN cost, in exchange for fast, reliable global playback.", h: ["st", "cdn"] },
    ],
    table: [
      ["Requirements", "Core features?", "Upload a video; watch a video. Out of scope: recommendations, comments, live streaming."],
      ["Requirements", "Scale and file size?", "~1M uploads/day, files up to several GB, global viewers. Playback must start fast."],
      ["Requirements", "Consistency and durability?", "Availability over consistency; an uploaded video must never be lost, though it may take minutes to appear."],
      ["Entities and API", "Entities?", "User, Video (metadata and status), and its renditions and segments in object storage."],
      ["Entities and API", "Endpoints?", "POST /videos → upload URL, and GET /videos/{id} → status and playback manifest."],
      ["High-level design", "Simplest design?", "Client → service → DB for metadata, object storage for files, CDN for playback."],
      ["High-level design", "Should files pass through our servers?", "No. The client uploads straight to object storage with a pre-signed URL.", "blobs"],
      ["Deep dive", "Uploads are huge and flaky?", "Chunked multipart upload with resume; the client retries only the failed chunks.", "blobs"],
      ["Deep dive", "Transcoding takes minutes. Block the request?", "No. Upload-complete goes on a queue, workers transcode, status moves processing → ready.", "longrunning"],
      ["Deep dive", "How does the user learn it is ready?", "Poll the status endpoint, or push via webhook or SSE.", "realtime"],
      ["Deep dive", "Processing has many steps?", "Pipeline: validate → transcode each resolution → thumbnails → publish, in a workflow engine.", "multistep"],
      ["Deep dive", "What if a worker crashes mid-job?", "Idempotent steps, retries with backoff, a dead-letter queue, and a checkpoint per segment."],
      ["Deep dive", "How do we serve playback fast?", "Small segments (HLS/DASH, adaptive bitrate) cached at CDN edges.", "reads"],
      ["Deep dive", "What tradeoff did we accept?", "A delay before a video is playable, extra storage for renditions, and CDN cost."],
    ],
  },
];

// ---------- building blocks in depth ----------
// rows: [common choice, specific use case, watch out for]

export const BLOCK_DEPTH = [
  {
    id: "gateway",
    name: "Gateway / load balancer",
    blurb: "One front door for all traffic. The load balancer spreads requests across healthy servers; the gateway adds TLS, auth, routing and rate limiting.",
    rows: [
      ["L4 LB (NLB, HAProxy)", "Raw TCP/UDP at very high throughput: game servers, DB proxies", "Cannot route by URL or header"],
      ["L7 LB (ALB, NGINX, Envoy)", "Route by path or header: /api to services, /static to a CDN", "More CPU per request than L4"],
      ["API gateway (Kong, AWS)", "Auth, validation and rate limits for public APIs", "One more hop; keep it thin"],
      ["CDN / edge (Cloudflare)", "Static assets, cached pages, DDoS protection near users", "Stale content and invalidation"],
      ["Rate limiter (token bucket)", "Stop abuse; protect login and payment endpoints", "Distributed counters need a shared store"],
      ["Balancing algorithms", "Round robin, least connections, or consistent hashing for sticky routing", "Hash skew creates hot nodes"],
    ],
  },
  {
    id: "services",
    name: "Services",
    blurb: "Stateless means a server keeps no user data between requests: everything it needs arrives with the request or comes from a shared store (database, cache). Any instance can serve any request, so you scale by adding instances and recover from a crash by replacing one.",
    rows: [
      ["Monolith", "Early stage or small team: one deploy, simple transactions", "Hard to scale parts independently"],
      ["Microservices", "Teams and features scale on their own: search vs payments", "Network calls, partial failures, ops cost"],
      ["Stateless API service", "CRUD endpoints behind a LB; session in a JWT or Redis", "Never keep sessions in local memory"],
      ["Stateful (WebSocket server)", "Holds live connections or in-memory state: chat, games", "Needs sticky routing and a reconnect plan"],
      ["Serverless (Lambda)", "Spiky, short tasks: image resize, webhooks", "Cold starts and execution limits"],
      ["Sync vs async calls", "REST or gRPC when the caller needs an answer; events when not", "Async needs retries and idempotency"],
    ],
  },
  {
    id: "cache",
    name: "Caches",
    blurb: "A fast copy of data that is expensive to fetch or compute, usually held in memory. Add one when reads dwarf writes or latency matters.",
    rows: [
      ["Redis", "Hot reads, sessions, leaderboards, rate limits, locks, pub/sub", "Memory cost; persistence and failover need setup"],
      ["Memcached", "Simple, large-scale key-value object caching", "No persistence or rich data types"],
      ["CDN cache", "Static files, images, video segments, cacheable API responses", "Invalidation delay; cache-key design"],
      ["Local in-process cache", "Config and tiny hot data with sub-millisecond reads", "Each instance holds its own, possibly stale, copy"],
      ["Materialized view", "Precomputed aggregates for dashboards and feeds", "Refresh cost and staleness"],
      ["Cache-aside (default)", "Read cache; on a miss read the DB and fill the cache", "Stampedes, hot keys, invalidation"],
    ],
  },
  {
    id: "database",
    name: "Databases",
    blurb: "Durable storage. Pick by access pattern: relations and transactions, key lookups at scale, documents, wide rows, search, graphs or analytics. Default to SQL unless a requirement says otherwise.",
    rows: [
      ["Relational: Postgres, MySQL", "Orders, payments, bookings: joins, transactions, constraints", "Vertical limits; sharding is hard"],
      ["Key-value: DynamoDB, Redis", "Simple lookups at huge scale: URL mappings, carts, sessions", "Limited queries; design keys up front"],
      ["Document: MongoDB", "Flexible, nested data: product catalogs, user profiles", "Weak joins; consistency varies by setup"],
      ["Wide-column: Cassandra", "Massive write volume: messages, events, time series", "Query by key only; eventual consistency"],
      ["Search: Elasticsearch", "Full-text and faceted search, log search", "Not a source of truth; indexing lag"],
      ["Graph: Neo4j", "Relationship queries: friends of friends, recommendations", "Hard to shard; niche"],
      ["Time-series: TimescaleDB", "Metrics, IoT and monitoring data", "Not for general-purpose data"],
      ["OLAP: BigQuery, Snowflake", "Analytics over large historical data", "Not for low-latency transactions"],
    ],
  },
  {
    id: "queue",
    name: "Queues and streams",
    blurb: "Decouple producers from consumers so work can be buffered, retried and processed at its own pace. Use one for async work, traffic spikes and fan-out.",
    rows: [
      ["Task queue: SQS, RabbitMQ", "Background jobs: emails, thumbnails; one consumer per message", "Limited ordering and exactly-once"],
      ["Log: Kafka, Kinesis", "Event streams and replay, many consumer groups: clickstream", "Partition design and ops complexity"],
      ["Pub/sub: SNS, Redis", "Fan-out to many subscribers: notifications, cache invalidation", "Redis pub/sub drops messages if nobody listens"],
      ["Dead-letter queue", "Park messages that keep failing so you can inspect them", "Needs alerts and a replay plan"],
      ["Delayed messages", "Seat-hold expiry, reminders, retry with backoff", "Timer precision varies"],
    ],
  },
  {
    id: "storage",
    name: "Object storage",
    blurb: "Cheap, durable storage for large files addressed by key. Not a file system and not a database: keep metadata in a database and the bytes here.",
    rows: [
      ["S3 / GCS / Azure Blob", "Images, video, backups, logs, static sites", "Higher latency than a database"],
      ["Pre-signed URLs", "Clients upload or download directly, bypassing servers", "Short expiry and narrow permissions"],
      ["Multipart upload", "Multi-GB files on flaky networks; resume failed chunks", "Clean up abandoned parts"],
      ["Storage tiers", "Cheaper hot, infrequent and archive tiers for old data", "Retrieval delays and fees"],
      ["CDN in front", "Fast global delivery of media", "Invalidation; signed URLs for private content"],
    ],
  },
  {
    id: "workers",
    name: "Workers",
    blurb: "Background processes that pull jobs from a queue and do slow or heavy work outside the request, so users are not left waiting.",
    rows: [
      ["Queue consumers: Celery, SQS", "Email, notifications, image processing", "Jobs may run twice, so make them idempotent"],
      ["Stream processors: Flink", "Real-time aggregation and fraud detection", "State management; exactly-once is hard"],
      ["Batch: Spark, Airflow, cron", "Nightly reports, ETL, model training", "Hours of latency; failures need reruns"],
      ["Workflow engine: Temporal", "Multi-step, long-running processes with retries and timers", "Learning curve and determinism rules"],
      ["Autoscaled worker pool", "Scale on queue depth for spiky workloads", "Downstream limits, such as DB connections"],
    ],
  },
];
