import { catalog } from "../lessons.ts";
export type Card = {
  id: string;
  topic: string;
  term: string;
  use: string;
  example: string;
  why: string;
  gap?: string;
  fill?: string;
};
export const topics = [
  "C#",
  "SQL Server",
  "Angular",
  ".NET",
  "JS / TS",
  "DSA",
  "System design",
  "Patterns",
  "Azure / DevOps",
  "Testing",
];
const extra = `
C#|int|Store a signed 32-bit whole number.|int.MinValue … int.MaxValue|4 bytes. Range −2,147,483,648 through 2,147,483,647.
C#|long|Store a signed 64-bit identifier.|long id = 3_000_000_000L;|8 bytes. Range −9,223,372,036,854,775,808 through 9,223,372,036,854,775,807.
C#|decimal|Keep decimal fractions for financial calculations.|decimal price = 19.99m;|16 bytes. Choose an explicit rounding policy.
C#|checked|Detect overflow during an integer calculation.|int x = int.MaxValue; checked { x++; }|Throws OverflowException instead of wrapping.
C#|byte|Store one unsigned octet.|byte mask = 255;|1 byte, 0 through 255.
C#|short|Read a signed 16-bit field.|short.MinValue … short.MaxValue|2 bytes, −32,768 through 32,767.
C#|ref|Pass an initialized variable that a method may replace.|void Increment(ref int n) => n++;|The caller and callee refer to the same storage.
C#|out|Require the callee to assign a result before returning normally.|int.TryParse(text, out var n)|The caller need not initialize the variable.
SQL Server|Nonclustered index|Add a separate access path without changing the clustered key.|CREATE INDEX IX_Orders_Customer ON Orders(CustomerId) INCLUDE (Amount);|Included columns can cover a query but add write cost.
SQL Server|Transaction|Commit a group of changes as one unit.|BEGIN TRAN; UPDATE Stock SET Qty = Qty - 1 WHERE Id = 1; COMMIT;|Handle errors with rollback and check the affected row count.
SQL Server|SARGable date range|Filter a timestamp by day while leaving the indexed column unmodified.|WHERE CreatedAt >= @day AND CreatedAt < DATEADD(day,1,@day)|A range can support an index seek. Verify the plan.
SQL Server|Actual execution plan|Compare estimated row counts with observed rows.|Enable Include Actual Execution Plan in SSMS.|Collect on safe test data. An actual plan executes the query.
SQL Server|Parameterization|Send values separately from SQL text.|WHERE Id = @id|Bind the parameter with the column’s type. Identifiers require an allowlist.
Angular|signal|Keep a writable reactive counter.|count = signal(0); count.update(n => n + 1);|Calling count() reads the current value.
Angular|computed|Derive a cached value from reactive inputs.|total = computed(() => this.qty() * this.price());|It tracks the signals read during evaluation.
Angular|effect|Synchronize signal changes with a non-reactive API.|effect(() => console.log(this.count()));|Prefer computed for a derived value. Create effects in an injection context.
Angular|input.required|Declare a mandatory parent-to-child input.|name = input.required<string>();|Read name() once Angular has supplied the value.
Angular|output|Publish an event from child to parent.|saved = output<number>(); this.saved.emit(42);|The parent listens with (saved).
Angular|inject|Resolve a dependency in an injection context.|private api = inject(HttpClient);|A component field initializer is an injection context.
Angular|OnPush|Limit checking of unaffected component subtrees.|changeDetection: ChangeDetectionStrategy.OnPush|Update object references. Template events and signals can also trigger checks.
Angular|@for|Render a collection with stable identity.|@for (u of users; track u.id) { {{ u.name }} }|Use a stable unique key to preserve DOM identity.
Angular|@if|Render content only when a condition holds.|@if (ready()) { <p>Loaded</p> }|The embedded view is created or removed as the condition changes.
Angular|AsyncPipe|Subscribe in a template and clean up automatically.|{{ user$ ¦ async }}|Angular unsubscribes when the view is destroyed.
Angular|switchMap|Keep only the latest search request.|terms.pipe(switchMap(t => api.search(t)))|It unsubscribes from the previous inner stream. This does not undo server writes.
Angular|concatMap|Send writes sequentially in arrival order.|saves.pipe(concatMap(x => api.save(x)))|Each inner stream must finish before the next starts.
Angular|mergeMap|Process independent requests concurrently.|ids.pipe(mergeMap(id => api.load(id), 4))|Completion order can differ from input order.
Angular|exhaustMap|Ignore repeated clicks while a request is active.|clicks.pipe(exhaustMap(() => api.submit()))|Inputs during the active request are discarded.
Angular|debounceTime|Wait for a pause in typing.|terms.pipe(debounceTime(300))|A newer value restarts the wait.
Angular|distinctUntilChanged|Suppress adjacent duplicate emissions.|text.pipe(distinctUntilChanged())|The default comparison uses strict equality.
Angular|takeUntilDestroyed|Tie a subscription to a component’s lifetime.|events.pipe(takeUntilDestroyed(this.destroyRef))|Useful for long-lived streams outside the template.
Angular|BehaviorSubject|Provide a current value immediately to a new subscriber.|new BehaviorSubject(0)|Requires an initial value.
Angular|FormControl|Model one field in a reactive form.|new FormControl('', { nonNullable: true })|A non-nullable control resets to its initial value.
Angular|CanActivateFn|Decide whether navigation should activate a route.|const gate: CanActivateFn = () => inject(Auth).allowed();|A route guard is a UI check. Enforce authorization on the server.
Angular|loadComponent|Defer loading a route component.|loadComponent: () => import('./profile').then(m => m.Profile)|Creates a lazy boundary for the route.
Angular|HttpInterceptorFn|Apply shared behavior to outgoing HTTP requests.|const log: HttpInterceptorFn = (req,next) => next(req);|Clone immutable requests to modify headers.
Angular|ngOnInit|Initialize after Angular sets initial inputs.|ngOnInit() { this.load(); }|Runs once per instance. Input changes can be handled with ngOnChanges.
Angular|ngAfterViewInit|Read an initialized view query.|ngAfterViewInit() { this.input.nativeElement.focus(); }|Avoid changing checked bindings during this hook.
.NET|Scoped|Share one service instance within a typical HTTP request.|services.AddScoped<IRepo, Repo>();|Do not capture it in a singleton.
.NET|Singleton|Share a thread-safe service across the container lifetime.|services.AddSingleton<ICache, Cache>();|Avoid storing per-user mutable state here.
.NET|Transient|Request a new service for each resolution.|services.AddTransient<IParser, Parser>();|A consumer may still retain that instance.
.NET|Middleware|Wrap downstream request processing.|app.Use(async (ctx,next) => { await next(ctx); });|Order matters. A component can short-circuit the pipeline.
.NET|AsNoTracking|Read entities without change tracking.|db.Users.AsNoTracking().ToListAsync()|Useful for read-only views. Changes are not tracked for SaveChanges.
.NET|Projection|Fetch just the columns needed by a DTO.|db.Users.Select(u => new { u.Id, u.Name })|Filter and project before materializing.
.NET|IQueryable|Compose a query for translation by a provider.|db.Orders.Where(o => o.Total > 0)|Check the generated SQL before assuming efficient translation.
.NET|IHttpClientFactory|Configure named clients with managed handler lifetimes.|factory.CreateClient("billing")|Set bounded timeouts. Retry only operations that are safe to repeat.
.NET|Optimistic concurrency|Detect a conflicting update with a version column.|builder.Property(x => x.Version).IsRowVersion();|Handle DbUpdateConcurrencyException by resolving the conflict.
.NET|CancellationToken|Propagate a client disconnect into a query.|await db.Users.ToListAsync(ctx.RequestAborted);|Cancellation must be observed by the operation.
.NET|ProblemDetails|Return a consistent structured API error.|Results.Problem(statusCode: 409)|Avoid leaking internal stack traces.
.NET|ValueTask|Reduce allocations in a measured frequently synchronous path.|ValueTask<int> ReadAsync()|Prefer Task by default. A ValueTask may only be consumable once.
JS / TS|Closure|Keep a lexical binding after the outer call returns.|const counter = () => { let n=0; return () => ++n; };|Each counter() creates separate state.
JS / TS|Promise.all|Await all independent promises and reject on the first rejection.|await Promise.all([a,b])|Other work is not automatically cancelled.
JS / TS|Promise.allSettled|Collect every promise outcome even on partial failure.|await Promise.allSettled(tasks)|Inspect each status before reading its value.
JS / TS|unknown|Require narrowing before using an untrusted value.|if (typeof x === 'string') x.trim();|Using any bypasses these checks.
JS / TS|Pick|Keep a subset of object properties in a type.|type Summary = Pick<User, 'id'>;|This type operation does not strip fields at runtime.
JS / TS|Partial|Make top-level properties optional for a patch.|type Patch = Partial<User>;|Nested fields do not automatically become optional.
JS / TS|Microtask|Run after the current call stack before the next timer task.|queueMicrotask(() => log(1));|An endless chain can delay rendering.
JS / TS|Nullish coalescing|Supply a default without replacing zero or false.|const n = count ?? 10;|Only null and undefined use the fallback.
DSA|Binary search|Find an item in sorted random-access data.|mid = lo + (hi-lo)/2|Discard half the interval each step. O(log n) comparisons.
DSA|Sliding window|Maintain an aggregate over consecutive values.|sum += a[right] - a[right-k]|A fixed-width window updates in constant time after initialization.
DSA|Two pointers|Find a pair sum in a sorted array using constant auxiliary space.|sum < target ? advance left : retreat right|Stop at equality and never reuse the same index.
DSA|Prefix sum|Answer many range sums on immutable data.|sum(l,r) = prefix[r+1] - prefix[l]|O(n) preprocessing, O(1) per inclusive query.
DSA|BFS|Find minimum hops in an unweighted graph.|enqueue start, visit layer by layer|Mark visited when enqueuing.
DSA|DFS|Explore a branch deeply before backtracking.|visit node, recurse into each unvisited child|An explicit stack avoids call-stack limits.
DSA|Monotonic stack|Find the next greater element in linear time.|Pop smaller pending values when a larger one arrives.|Each index is pushed and popped at most once.
DSA|Min heap|Efficiently remove the smallest priority repeatedly.|Peek O(1), insert and extract O(log n)|Useful for merging sorted streams.
DSA|Memoization|Avoid recomputing a recursive subproblem.|cache[state] = solve(state)|The key must include every input that affects the answer.
DSA|Topological sort|Order jobs so prerequisites finish first.|Start with zero incoming edges.|Remaining vertices after processing can indicate a cycle.
System design|Idempotency key|Prevent duplicate payments after a retry.|Store the request key and outcome atomically.|Scope keys per client and check request identity.
System design|Cache aside|Fetch on a cache miss and populate the cache.|Read cache → miss → database → populate|Plan invalidation and expiry for stale values.
System design|Transactional outbox|Persist a business update and an event together.|Save data and outbox row in one transaction.|The relay may publish twice. Deduplicate at consumers.
System design|Circuit breaker|Stop repeatedly calling an unhealthy dependency.|Closed → open → half-open probe|Different from a timeout on a single request.
System design|Backpressure|Prevent fast producers overwhelming a slower consumer.|Bounded queue with a capacity policy|Choose whether to wait, reject or shed work.
System design|Read replica|Scale read-heavy traffic horizontally.|Route tolerant reads to replicas.|Replication lag may break immediate read-after-write expectations.
System design|Consistent hashing|Reduce key movement when adding cache nodes.|Place virtual nodes on a hash ring.|Monitor hot keys and skew.
System design|Cursor pagination|Read deep result pages without increasingly large offsets.|WHERE Id > @last ORDER BY Id|Use a unique, stable cursor and matching index.
Patterns|Strategy|Switch pricing algorithms behind a common interface.|IPricing.Calculate(order)|The client chooses a policy without changing the calculation contract.
Patterns|Decorator|Wrap an implementation to add logging or metrics.|LoggingRepo wraps IRepo|Keep the original contract intact.
Patterns|Adapter|Expose a legacy API through an expected interface.|LegacyGatewayAdapter implements IPayment|Translate incompatible models at the boundary.
Patterns|Factory Method|Let subclasses choose a concrete product.|protected abstract IParser CreateParser();|Creation varies independently of the calling workflow.
Patterns|Dependency inversion|Make high-level policy depend on abstractions.|Checkout depends on IPayment|Dependency injection is one way to implement this.
Patterns|Interface segregation|Avoid forcing consumers to depend on unused methods.|IReader and IWriter|Separate interfaces by client need.
Azure / DevOps|Managed identity|Let an Azure resource authenticate without storing a client secret.|Assign the identity a scoped role.|Grant only necessary permissions.
Azure / DevOps|Service Bus queue|Decouple reliable asynchronous enterprise work.|Send → receive → complete|Expect redelivery and handle duplicates.
Azure / DevOps|Deployment slot|Warm a new App Service release before switching traffic.|Stage → smoke test → swap|Keep environment-specific settings sticky.
Azure / DevOps|Application Insights|Trace one request across downstream dependencies.|Correlate spans by operation ID.|Sample carefully and exclude sensitive payloads.
Azure / DevOps|Blue-green deployment|Switch traffic between two complete environments.|Validate green, switch from blue.|Keep rollback and database compatibility in mind.
Azure / DevOps|CI pipeline|Validate each proposed code change automatically.|Restore → build → test → publish artifact|Promote the same tested artifact through stages.
Testing|Unit test|Verify one small behavior in isolation.|Arrange → act → assert|Use deterministic inputs and explicit assertions.
Testing|Integration test|Check how real components work together.|Run a query against a disposable database.|Use isolated data and clean up fixtures.
Testing|Contract test|Detect incompatible changes at an API boundary.|Verify provider response against consumer expectations.|Check required fields and semantics.
Testing|Test double|Replace an external dependency for predictable outcomes.|Inject a fake clock.|Avoid mocking details irrelevant to behavior.
Testing|Theory|Run one xUnit test against multiple input sets.|[Theory] [InlineData(0)]|Include boundaries, empty inputs and failures.
Testing|Load test|Measure behavior under expected concurrent traffic.|Track throughput, p95 and errors together.|Use an isolated environment with representative data.
`;
export const cards: Card[] = [
  ...Object.entries(catalog).flatMap(([lang, items]) =>
    items.map((x) => ({
      id: x.id,
      topic: lang === "cs" ? "C#" : "SQL Server",
      term: x.name,
      gap: x.before + "____" + x.after,
      fill: x.answer,
      use: x.use,
      example: x.before + x.answer + x.after + "\n→ " + x.result,
      why: x.tip,
    })),
  ),
  ...extra
    .trim()
    .split(/\r?\n/)
    .map((row) => {
      const [topic, term, use, example, why] = row.split("|");
      return {
        id:
          "learn-" +
          topics.indexOf(topic) +
          "-" +
          term.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        topic,
        term,
        use,
        example: example.replace("¦", "|"),
        why,
      };
    }),
];
