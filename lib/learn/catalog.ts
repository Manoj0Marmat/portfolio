// Every topic Code Katta plans to teach, ready or not. Track pages list them
// all so the road ahead is visible; only `ready` topics link to a page.
import type { Track } from "./types.ts";

export type CatalogEntry = {
  track: Track;
  slug: string;
  short: string;
  group: string;
  blurb: string;
  ready: boolean;
};

export const TRACKS: Record<Track, { title: string; label: string; blurb: string; groups: string[] }> = {
  csharp: {
    title: "C#",
    label: "C# · .NET 10",
    blurb:
      "Every collection member, the algorithms behind them and LINQ, with the real internals animated.",
    groups: ["Collections", "Algorithms", "LINQ", "Language & runtime"],
  },
  sql: {
    title: "T-SQL",
    label: "T-SQL · SQL Server 2025",
    blurb:
      "Joins, grouping, window functions and every built-in function, then how the engine actually runs them.",
    groups: ["Querying", "Functions", "Performance internals"],
  },
};

const cs = (slug: string, short: string, group: string, blurb: string, ready = false): CatalogEntry => ({
  track: "csharp",
  slug,
  short,
  group,
  blurb,
  ready,
});
const sql = (slug: string, short: string, group: string, blurb: string, ready = false): CatalogEntry => ({
  track: "sql",
  slug,
  short,
  group,
  blurb,
  ready,
});

export const CATALOG: CatalogEntry[] = [
  cs("dictionary", "Dictionary", "Collections", "Find a value instantly by its key.", true),
  cs("array", "Array", "Collections", "A fixed row of numbered seats."),
  cs("list", "List", "Collections", "An array that grows when it fills."),
  cs("hashset", "HashSet", "Collections", "Unique items and set algebra."),
  cs("queue", "Queue", "Collections", "First in, first out, on a circular buffer."),
  cs("stack", "Stack", "Collections", "Last in, first out."),
  cs("linkedlist", "LinkedList", "Collections", "Coupled nodes: cheap inserts, slow search."),
  cs("priorityqueue", "PriorityQueue", "Collections", "Smallest priority out first, on a heap."),
  cs("sorted", "Sorted collections", "Collections", "Dictionaries and sets kept in key order."),
  cs("strings", "string & StringBuilder", "Collections", "Immutable text and its mutable builder."),
  cs("big-o", "Big-O", "Algorithms", "How cost grows as data grows."),
  cs("sorting", "Sorting", "Algorithms", "Kids lining up by height, seven ways."),
  cs("binary-search", "Binary search", "Algorithms", "Halve the search every step."),
  cs("two-pointers", "Two pointers & windows", "Algorithms", "Patterns that turn O(n²) into O(n)."),
  cs("linq", "LINQ operators", "LINQ", "Every Enumerable operator, by family."),
  cs("deferred", "Deferred execution", "LINQ", "Why a query runs only when you read it."),
  cs("types-memory", "Value vs reference", "Language & runtime", "Copies, references, stack and heap."),
  cs("gc", "Garbage collection", "Language & runtime", "Generations and what the GC collects."),
  cs("async", "async / await", "Language & runtime", "Waiting without blocking a thread."),
  sql("joins", "JOINs", "Querying", "Match rows from two tables, and how the engine does it.", true),
  sql("logical-order", "Logical query order", "Querying", "The order SQL Server reads your query."),
  sql("group-by", "GROUP BY & HAVING", "Querying", "Fold rows into groups."),
  sql("window", "Window functions", "Querying", "Rank and compare rows without collapsing them."),
  sql("cte", "CTEs & recursion", "Querying", "Named subqueries and walking hierarchies."),
  sql("set-ops", "Set operators", "Querying", "UNION, INTERSECT and EXCEPT."),
  sql("string-fns", "String functions", "Functions", "Every built-in string function."),
  sql("date-fns", "Date & time functions", "Functions", "Every built-in date function."),
  sql("conversion", "Conversion & logical", "Functions", "CAST, TRY_CONVERT, IIF, COALESCE and more."),
  sql("indexes", "Indexes & the B-tree", "Performance internals", "Seek, scan and key lookup, page by page."),
  sql("statistics", "Statistics & estimates", "Performance internals", "How the optimizer guesses row counts."),
  sql("locking", "Locking & deadlocks", "Performance internals", "Who waits for whom, and why."),
];
