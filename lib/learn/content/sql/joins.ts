import type { Topic } from "../../types.ts";

const setup = `CREATE TABLE Students (RollNo int PRIMARY KEY, Name nvarchar(20) NOT NULL, City nvarchar(20) NOT NULL);
INSERT Students VALUES (1, N'Aarti', N'Nashik'), (2, N'Ganesh', N'Buldhana'), (3, N'Pooja', N'Pune'),
                       (4, N'Sai', N'Nashik'), (5, N'Vithal', N'Shegaon');
CREATE TABLE Marks (RollNo int NULL, Subject nvarchar(20) NOT NULL, Score int NOT NULL);
INSERT Marks VALUES (1, N'Maths', 91), (1, N'Marathi', 84), (2, N'Maths', 78),
                    (3, N'Maths', 88), (4, N'Maths', 65), (6, N'Maths', 70);`;

const cols = "SELECT s.RollNo AS StudentRoll, s.Name, m.RollNo AS MarkRoll, m.Subject, m.Score";

const joins = {
  track: "sql",
  slug: "joins",
  title: "JOINs",
  short: "JOINs",
  oneLiner: "Line up rows from two tables on a shared key, and let SQL Server choose how to find the matches.",
  terms: {
    en: "Join",
    mr: "जोडणी",
    mrRoman: "jodni",
    hi: "जोड़",
    hiRoman: "jod",
  },
  tier: 3,
  bigO: [
    { op: "Nested Loops, inner side scanned", cost: "O(n × m)", note: "fine when the outer side is small" },
    { op: "Nested Loops, inner side indexed", cost: "O(n log m)", note: "one seek per outer row" },
    { op: "Merge Join", cost: "O(n + m)", note: "both inputs sorted on the key" },
    { op: "Hash Match", cost: "O(n + m)", note: "needs memory for the smaller input" },
  ],
  scene: {
    id: "registers",
    name: "Two school registers",
    intro:
      "The school office keeps an admission register (roll number, name, city) and a marks register (roll number, subject, score). Joining them means lining up every student with their marks by roll number. Vithal missed the exam, roll 6 is a mark with no admission entry yet, and Aarti has two marks. Those three edge cases are what the join types disagree about.",
  },
  rules: [
    "The join type decides which rows come back; the algorithm decides how fast. Changing the algorithm never changes the rows.",
    "INNER JOIN keeps only matched pairs. OUTER joins keep unmatched rows and fill the missing side with NULL.",
    "A key that repeats on one side repeats the other side's row: one student with two marks appears twice.",
    "NULL never equals anything, not even NULL, so NULL keys never join.",
    "Without ORDER BY the row order is whatever the algorithm produced. Never rely on it.",
  ],
  story: {
    title: "Say what you want, not how to find it",
    people: "Edgar F. Codd (IBM), then Patricia Selinger and the System R team",
    year: "1970 · 1979",
    place: "IBM San Jose Research Laboratory",
    problem:
      "In the 1960s, programs reached data by following pointers through hierarchical and network databases, record by record. Reorganize how the data was stored and every program that walked those pointers broke.",
    aha:
      "Codd proposed keeping data in plain tables and combining them with set operations. The join matches rows of two tables on a shared value, so a program states which rows it wants and the system works out how to fetch them. In 1979 Selinger's team showed how the system should decide: estimate the cost of each way to run the query, including nested-loop and merge joins, and pick the cheapest.",
    today:
      "SQL Server's optimizer makes that choice for every join, with the hash join added to the menu: Nested Loops, Merge Join and Hash Match are the operators in your execution plans. The JOIN … ON syntax itself arrived with the SQL-92 standard. Before it, tables were listed with commas and matched in WHERE, and SQL Server wrote outer joins as *= and =*. Those operators only ran at compatibility level 80, and SQL Server 2012 dropped that level.",
    sources: [
      { label: "Codd, A Relational Model of Data for Large Shared Data Banks (1970)", url: "https://dl.acm.org/doi/10.1145/362384.362685" },
      { label: "Selinger et al., Access Path Selection in a Relational DBMS (1979)", url: "https://dl.acm.org/doi/10.1145/582095.582099" },
      { label: "Join (SQL) (Wikipedia)", url: "https://en.wikipedia.org/wiki/Join_(SQL)" },
      { label: "History of SQL standards (LearnSQL)", url: "https://learnsql.com/blog/history-of-sql-standards/" },
      {
        label: "Deprecated features in SQL Server 2008 R2: *= and =* (Microsoft)",
        url: "https://learn.microsoft.com/en-us/previous-versions/sql/sql-server-2008-r2/ms143729(v=sql.105)",
      },
    ],
  },
  groups: [
    {
      name: "Which rows come back",
      intro: "Every example runs against the two registers above, on SQL Server 2025.",
      members: [
        {
          id: "inner-join",
          name: "INNER JOIN",
          kind: "clause",
          signature: "FROM A [INNER] JOIN B ON <condition>",
          does: "Returns one row for every pair of rows whose ON condition is true. Rows without a partner disappear from both sides.",
          cost: "Depends on the algorithm",
          tier: 3,
          since: "SQL-92",
          example: {
            lang: "sql",
            code: `${cols}
FROM Students AS s
INNER JOIN Marks AS m ON m.RollNo = s.RollNo
ORDER BY s.RollNo, m.Subject;`,
          },
          demo: "inner",
          gotcha: "Aarti appears twice because she has two marks. INNER JOIN multiplies rows when the key repeats.",
          patterns: ["join-fan-out"],
          lesson: "sql-inner-join",
        },
        {
          id: "left-join",
          name: "LEFT JOIN",
          kind: "clause",
          signature: "FROM A LEFT [OUTER] JOIN B ON <condition>",
          does: "Keeps every row of the left table. Where nothing on the right matches, the right table's columns are NULL.",
          cost: "Depends on the algorithm",
          tier: 3,
          since: "SQL-92",
          example: {
            lang: "sql",
            code: `${cols}
FROM Students AS s
LEFT JOIN Marks AS m ON m.RollNo = s.RollNo
ORDER BY s.RollNo, m.Subject;`,
          },
          demo: "left",
          gotcha: "A WHERE condition on a right-table column throws the NULL rows away again. Put that condition in ON.",
          patterns: ["where-undoes-left-join"],
          lesson: "sql-left-join",
        },
        {
          id: "right-join",
          name: "RIGHT JOIN",
          kind: "clause",
          signature: "FROM A RIGHT [OUTER] JOIN B ON <condition>",
          does: "The mirror of LEFT JOIN: keeps every row of the right table, with NULLs where the left has no match.",
          cost: "Depends on the algorithm",
          tier: 2,
          since: "SQL-92",
          example: {
            lang: "sql",
            code: `${cols}
FROM Students AS s
RIGHT JOIN Marks AS m ON m.RollNo = s.RollNo
ORDER BY COALESCE(s.RollNo, m.RollNo), m.Subject;`,
          },
          demo: "right",
          gotcha: "Most teams write it as a LEFT JOIN with the tables swapped, so every query reads left to right.",
        },
        {
          id: "full-join",
          name: "FULL JOIN",
          kind: "clause",
          signature: "FROM A FULL [OUTER] JOIN B ON <condition>",
          does: "Keeps every row from both sides: matched pairs, plus unmatched rows from either side with NULLs on the other.",
          cost: "Depends on the algorithm",
          tier: 2,
          since: "SQL-92",
          example: {
            lang: "sql",
            code: `${cols}
FROM Students AS s
FULL JOIN Marks AS m ON m.RollNo = s.RollNo
ORDER BY COALESCE(s.RollNo, m.RollNo), m.Subject;`,
          },
          demo: "full",
          gotcha: "Either key can be NULL, so group or sort on COALESCE(s.RollNo, m.RollNo).",
          lesson: "sql-full-outer-join",
        },
        {
          id: "cross-join",
          name: "CROSS JOIN",
          kind: "clause",
          signature: "FROM A CROSS JOIN B",
          does: "Pairs every row of one table with every row of the other. There is no ON clause.",
          cost: "O(n × m) rows",
          tier: 2,
          since: "SQL-92",
          example: {
            lang: "sql",
            code: `SELECT s.RollNo, s.Name, sub.Subject
FROM Students AS s
CROSS JOIN (VALUES (N'Maths'), (N'Marathi')) AS sub(Subject)
ORDER BY s.RollNo, sub.Subject DESC;`,
          },
          demo: "cross",
          gotcha: "Useful for grids and calendars. By accident (a forgotten ON or WHERE) it multiplies row counts.",
          patterns: ["missing-join-predicate"],
        },
        {
          id: "comma-join",
          name: "Comma join (before SQL-92)",
          kind: "clause",
          signature: "FROM A, B WHERE <condition>",
          does: "The original way to write a join: list the tables with commas and put the match in WHERE. Still valid for inner joins.",
          cost: "Same plan as INNER JOIN",
          tier: 1,
          since: "SQL-86",
          example: {
            lang: "sql",
            code: `SELECT s.Name, m.Subject, m.Score
FROM Students AS s, Marks AS m
WHERE m.RollNo = s.RollNo
ORDER BY s.RollNo, m.Subject;`,
          },
          gotcha: "Forget the WHERE and it silently becomes a CROSS JOIN. Write JOIN … ON so the match can't go missing.",
          patterns: ["missing-join-predicate"],
        },
      ],
    },
    {
      name: "Match or no match",
      members: [
        {
          id: "exists",
          name: "EXISTS (semi join)",
          kind: "clause",
          signature: "WHERE EXISTS (SELECT 1 FROM B WHERE B.key = A.key)",
          does: "Keeps a left row if at least one matching row exists. Each left row appears at most once, and the search stops at the first match.",
          cost: "Often stops early",
          tier: 3,
          since: "Standard SQL",
          example: {
            lang: "sql",
            code: `SELECT s.RollNo, s.Name
FROM Students AS s
WHERE EXISTS (SELECT 1 FROM Marks AS m WHERE m.RollNo = s.RollNo)
ORDER BY s.RollNo;`,
          },
          demo: "exists",
          gotcha: "Aarti appears once here but twice with INNER JOIN. When you only need “has any”, EXISTS avoids duplicates and DISTINCT.",
          lesson: "sql-exists",
        },
        {
          id: "not-exists",
          name: "NOT EXISTS (anti join)",
          kind: "clause",
          signature: "WHERE NOT EXISTS (SELECT 1 FROM B WHERE B.key = A.key)",
          does: "Keeps a left row only if no matching row exists: who never ordered, who missed the exam.",
          cost: "Often stops early",
          tier: 3,
          since: "Standard SQL",
          example: {
            lang: "sql",
            code: `SELECT s.RollNo, s.Name
FROM Students AS s
WHERE NOT EXISTS (SELECT 1 FROM Marks AS m WHERE m.RollNo = s.RollNo)
ORDER BY s.RollNo;`,
          },
          demo: "notExists",
          gotcha: "LEFT JOIN … WHERE m.RollNo IS NULL gives the same rows. NOT IN does not, once a NULL appears.",
          patterns: ["not-in-null"],
          lesson: "sql-not-exists",
        },
        {
          id: "not-in",
          name: "NOT IN",
          kind: "operator",
          signature: "WHERE A.key NOT IN (SELECT B.key FROM B)",
          does: "Looks like an anti join, but if the subquery returns a single NULL, every comparison becomes UNKNOWN and no rows come back.",
          cost: "Like NOT EXISTS, plus NULL checks",
          tier: 3,
          since: "Standard SQL",
          example: {
            lang: "sql",
            code: `INSERT Marks VALUES (NULL, N'Maths', 50);   -- a mark with a missing roll number
SELECT s.Name
FROM Students AS s
WHERE s.RollNo NOT IN (SELECT m.RollNo FROM Marks AS m)
ORDER BY s.RollNo;`,
          },
          gotcha: "Zero rows, not Vithal. Use NOT EXISTS, or filter the subquery with WHERE m.RollNo IS NOT NULL.",
          patterns: ["not-in-null"],
        },
        {
          id: "null-keys",
          name: "NULL keys never match",
          kind: "concept",
          does: "= compares values, and NULL means unknown, so NULL = NULL is UNKNOWN, not true. Rows with NULL keys never join.",
          cost: "—",
          tier: 2,
          since: "Standard SQL",
          example: {
            lang: "sql",
            code: `SELECT COUNT(*) AS Matches
FROM (VALUES (CAST(NULL AS int))) AS a(k)
JOIN (VALUES (CAST(NULL AS int))) AS b(k) ON b.k = a.k;`,
          },
          gotcha: "To treat NULLs as equal, say so: ON b.k = a.k OR (b.k IS NULL AND a.k IS NULL), or use IS NOT DISTINCT FROM (SQL Server 2022+).",
        },
        {
          id: "on-vs-where",
          name: "ON vs WHERE",
          kind: "concept",
          does: "In an outer join, ON decides which rows match; WHERE filters the joined result afterwards, NULL-padded rows included.",
          cost: "—",
          tier: 3,
          since: "SQL-92",
          example: {
            lang: "sql",
            code: `-- Filter in ON: every student stays
SELECT s.Name, m.Score FROM Students AS s
LEFT JOIN Marks AS m ON m.RollNo = s.RollNo AND m.Subject = N'Marathi'
ORDER BY s.RollNo;
-- Filter in WHERE: the LEFT JOIN quietly becomes an INNER JOIN
SELECT s.Name, m.Score FROM Students AS s
LEFT JOIN Marks AS m ON m.RollNo = s.RollNo
WHERE m.Subject = N'Marathi'
ORDER BY s.RollNo;`,
          },
          gotcha: "For INNER JOIN, ON and WHERE give the same rows. The difference only bites in outer joins.",
          patterns: ["where-undoes-left-join"],
        },
      ],
    },
    {
      name: "Special shapes",
      members: [
        {
          id: "self-join",
          name: "Self join",
          kind: "concept",
          signature: "FROM T AS a JOIN T AS b ON <condition>",
          does: "Joins a table to itself under two aliases: employee and manager, or students from the same city.",
          cost: "Depends on the algorithm",
          tier: 2,
          since: "SQL-92",
          example: {
            lang: "sql",
            code: `SELECT a.Name, b.Name AS Neighbour, a.City
FROM Students AS a
JOIN Students AS b ON b.City = a.City AND b.RollNo > a.RollNo
ORDER BY a.RollNo;`,
          },
          gotcha: "b.RollNo > a.RollNo keeps each pair once and stops a row from pairing with itself.",
        },
        {
          id: "cross-apply",
          name: "CROSS APPLY",
          kind: "clause",
          signature: "FROM A CROSS APPLY (subquery that can use A's columns)",
          does: "Runs a subquery once per left row, where the subquery can reference that row. Rows for which it returns nothing are dropped.",
          cost: "Once per left row",
          tier: 2,
          since: "SQL Server 2005",
          example: {
            lang: "sql",
            code: `SELECT s.Name, best.Subject, best.Score
FROM Students AS s
CROSS APPLY (SELECT TOP (1) m.Subject, m.Score FROM Marks AS m
             WHERE m.RollNo = s.RollNo ORDER BY m.Score DESC) AS best
ORDER BY s.RollNo;`,
          },
          gotcha: "The classic use is “top N per group”. ROW_NUMBER() does the same and is often cheaper when most groups are read anyway.",
          lesson: "sql-cross-apply",
        },
        {
          id: "outer-apply",
          name: "OUTER APPLY",
          kind: "clause",
          signature: "FROM A OUTER APPLY (subquery that can use A's columns)",
          does: "Like CROSS APPLY, but keeps left rows whose subquery returns nothing, with NULLs: the LEFT JOIN of APPLY.",
          cost: "Once per left row",
          tier: 2,
          since: "SQL Server 2005",
          example: {
            lang: "sql",
            code: `SELECT s.Name, best.Subject, best.Score
FROM Students AS s
OUTER APPLY (SELECT TOP (1) m.Subject, m.Score FROM Marks AS m
             WHERE m.RollNo = s.RollNo ORDER BY m.Score DESC) AS best
ORDER BY s.RollNo;`,
          },
          lesson: "sql-outer-apply",
        },
      ],
    },
    {
      name: "How SQL Server finds the matches",
      intro:
        "The optimizer picks one algorithm per join from estimated row counts, indexes and sort order. A hint like OPTION (HASH JOIN) forces one, which is useful for learning and rarely for production.",
      members: [
        {
          id: "nested-loops",
          name: "Nested Loops",
          kind: "algorithm",
          signature: "OPTION (LOOP JOIN)",
          does: "For each row of the outer input, search the inner input. With an index on the inner join column each search is a seek; without one it is a scan.",
          cost: "O(n × m) scanning · O(n log m) seeking",
          tier: 3,
          since: "Every version",
          example: {
            lang: "sql",
            code: `SELECT COUNT(*) AS Rows
FROM Students AS s
JOIN Marks AS m ON m.RollNo = s.RollNo
OPTION (LOOP JOIN);`,
          },
          demo: "nestedLoops",
          gotcha: "STATISTICS IO's Scan count on the inner table equals the outer row count. Thousands of scans on a big table is the Invisible N+1.",
          patterns: ["invisible-n-plus-1"],
        },
        {
          id: "nested-loops-index",
          name: "Nested Loops + index seek",
          kind: "algorithm",
          does: "The same loop, but each search jumps straight to the key through an index on the inner table: the best plan when the outer input is small.",
          cost: "O(n log m)",
          tier: 3,
          since: "Every version",
          demo: "nestedLoopsIndex",
          gotcha: "If the join columns' types differ, SQL Server converts one side row by row and the seek becomes a scan.",
          patterns: ["implicit-cast-join"],
        },
        {
          id: "merge-join",
          name: "Merge Join",
          kind: "algorithm",
          signature: "OPTION (MERGE JOIN)",
          does: "Walks two inputs that are both sorted on the join key, advancing whichever side is behind. Each input is read once.",
          cost: "O(n + m), plus a Sort if an input isn't already ordered",
          tier: 2,
          since: "Every version",
          example: {
            lang: "sql",
            code: `SELECT COUNT(*) AS Rows
FROM Students AS s
JOIN Marks AS m ON m.RollNo = s.RollNo
OPTION (MERGE JOIN);`,
          },
          demo: "merge",
          gotcha: "A Sort operator feeding a Merge Join is often the expensive part. An index in join-key order removes it.",
        },
        {
          id: "hash-match",
          name: "Hash Match",
          kind: "algorithm",
          signature: "OPTION (HASH JOIN)",
          does: "Builds a hash table from the smaller input, then probes it with each row of the larger one. Good for large, unsorted, unindexed inputs.",
          cost: "O(n + m), memory for the build side",
          tier: 3,
          since: "SQL Server 7.0",
          example: {
            lang: "sql",
            code: `SELECT COUNT(*) AS Rows
FROM Students AS s
JOIN Marks AS m ON m.RollNo = s.RollNo
OPTION (HASH JOIN);`,
          },
          demo: "hash",
          gotcha: "If the row estimate is too low, the memory grant is too small and the build side spills to tempdb. The plan shows a spill warning.",
        },
        {
          id: "adaptive-join",
          name: "Adaptive Join",
          kind: "algorithm",
          does: "Starts building a hash table and decides at run time, once it knows the real row count, whether to finish as a Hash Match or switch to Nested Loops.",
          cost: "Chooses at run time",
          tier: 1,
          since: "SQL Server 2017 (batch mode)",
          gotcha: "It needs batch mode: a columnstore index, or batch mode on rowstore (SQL Server 2019+, compatibility level 150 or higher).",
        },
      ],
    },
  ],
  interview: {
    signals: [
      {
        phrase: "“…including those who never / even if they have no…”",
        match: ["including", "even if", "even those", "with or without", "never placed", "have not placed", "with no orders"],
        think: "LEFT JOIN, keeping every row of the main table",
        why: "An INNER JOIN would silently drop the rows with no match.",
        member: "left-join",
      },
      {
        phrase: "“Find those who have never… / don't have any…”",
        match: ["never", "don't have", "do not have", "does not have", "without any", "no orders", "missing from"],
        think: "NOT EXISTS (an anti join)",
        why: "Safe with NULLs, never duplicates, and stops at the first match.",
        member: "not-exists",
      },
      {
        phrase: "“…who have at least one…”",
        match: ["at least one", "have placed", "has any", "have any", "who have ordered", "at least once"],
        think: "EXISTS (a semi join)",
        why: "Returns each row once, however many matches it has.",
        member: "exists",
      },
      {
        phrase: "“Every combination / all pairs”",
        match: ["every combination", "all combinations", "all pairs", "every pair", "each possible"],
        think: "CROSS JOIN",
        why: "That's exactly what it returns: rows of A × rows of B.",
        member: "cross-join",
      },
      {
        phrase: "“The latest / top N for each…”",
        match: ["latest", "most recent", "top 3", "top n", "for each customer", "per customer", "per group", "highest per"],
        think: "CROSS APPLY (TOP n … ORDER BY), or ROW_NUMBER()",
        why: "APPLY runs the TOP query once per row of the outer table.",
        member: "cross-apply",
      },
      {
        phrase: "“Employee and their manager / pairs from the same table”",
        match: ["manager", "managers", "same table", "same city", "same department", "colleague", "hierarchy"],
        think: "A self join: the table twice, with two aliases",
        why: "Each alias plays one role: a for the employee, b for the manager.",
        member: "self-join",
      },
      {
        phrase: "“Rows in A that are not in B”",
        match: ["not in", "aren't in", "are not in", "is not in", "don't appear", "compare two lists"],
        think: "NOT EXISTS, or EXCEPT, not NOT IN",
        why: "NOT IN returns nothing once the other list contains a NULL.",
        member: "not-in",
      },
    ],
    problems: [
      { name: "Customers Who Never Order", idea: "LEFT JOIN Orders … WHERE o.Id IS NULL, or NOT EXISTS; both are anti joins." },
      { name: "Employees Earning More Than Their Managers", idea: "Self join: Employee e JOIN Employee m ON m.Id = e.ManagerId WHERE e.Salary > m.Salary." },
      { name: "Combine Two Tables", idea: "LEFT JOIN the address table so people without an address still appear." },
      { name: "Latest order per customer", idea: "CROSS APPLY (SELECT TOP (1) … ORDER BY OrderDate DESC), or ROW_NUMBER() … = 1." },
      { name: "Count orders per customer, zeros included", idea: "LEFT JOIN and COUNT(o.OrderId): COUNT(*) would count the NULL row as 1." },
    ],
    followUps: [
      {
        q: "Why did my LEFT JOIN return fewer rows than the left table?",
        a: "A WHERE condition on a right-table column removed the NULL-padded rows. Move that condition into ON.",
      },
      {
        q: "Why did the row count or SUM grow after adding a join?",
        a: "The key isn't unique on one side, so each extra match repeats the row (fan-out). Aggregate before joining, or use EXISTS when you only need to know a match exists.",
      },
      {
        q: "INNER JOIN or EXISTS?",
        a: "When you only read columns of the left table, EXISTS returns the same rows without duplicates and can stop at the first match.",
      },
      {
        q: "Nested Loops, Merge or Hash: which is fastest?",
        a: "It depends on sizes, indexes and sort order. Nested Loops suits a small outer input with an indexed inner one, Merge suits two large inputs already sorted on the key, and Hash suits large unsorted inputs if memory allows. The optimizer chooses from estimated row counts, so bad estimates pick the wrong one.",
      },
      {
        q: "Does T-SQL have NATURAL JOIN or USING?",
        a: "No. T-SQL always spells out ON, which also keeps a join from changing when someone adds a same-named column.",
      },
    ],
  },
  perf: [
    {
      id: "where-undoes-left-join",
      name: "WHERE Undoes the LEFT JOIN",
      symptom: "A LEFT JOIN returns only matched rows; customers without orders vanish.",
      bad: `SELECT c.Name, o.Total
FROM Customers AS c
LEFT JOIN Orders AS o ON o.CustomerId = c.Id
WHERE o.Status = 'Paid';`,
      good: `SELECT c.Name, o.Total
FROM Customers AS c
LEFT JOIN Orders AS o ON o.CustomerId = c.Id
                     AND o.Status = 'Paid';`,
      why: "WHERE runs after the join. For a customer with no orders, o.Status is NULL, NULL = 'Paid' is UNKNOWN, and the row is filtered out.",
      numbers: "In the example above: 5 rows with the filter in ON, 1 row with it in WHERE.",
    },
    {
      id: "join-fan-out",
      name: "Join Fan-out",
      symptom: "Totals are inflated after adding one more join.",
      bad: `SELECT s.Name, SUM(f.Amount) AS Fees
FROM Students AS s
JOIN Fees  AS f ON f.RollNo = s.RollNo
JOIN Marks AS m ON m.RollNo = s.RollNo   -- 2 marks = fees counted twice
GROUP BY s.Name;`,
      good: `SELECT s.Name, f.Fees
FROM Students AS s
JOIN (SELECT RollNo, SUM(Amount) AS Fees
      FROM Fees GROUP BY RollNo) AS f ON f.RollNo = s.RollNo;`,
      why: "Each fee row is repeated once per mark row before SUM runs. Aggregate each child table on its own, then join.",
    },
    {
      id: "not-in-null",
      name: "NOT IN with a NULL",
      symptom: "An anti join with NOT IN suddenly returns no rows at all.",
      bad: `SELECT s.Name FROM Students AS s
WHERE s.RollNo NOT IN (SELECT m.RollNo FROM Marks AS m);`,
      good: `SELECT s.Name FROM Students AS s
WHERE NOT EXISTS (SELECT 1 FROM Marks AS m WHERE m.RollNo = s.RollNo);`,
      why: "x NOT IN (1, 2, NULL) means x <> 1 AND x <> 2 AND x <> NULL. The last part is UNKNOWN, so the whole condition is never true.",
      numbers: "One NULL roll number in Marks: NOT IN returns 0 rows, NOT EXISTS returns Vithal.",
    },
    {
      id: "invisible-n-plus-1",
      name: "Invisible N+1",
      symptom: "STATISTICS IO shows a Scan count on the inner table close to the outer table's row count.",
      bad: `-- No index on Marks(RollNo): each student triggers a full scan
SELECT s.Name, m.Score
FROM Students AS s
JOIN Marks AS m ON m.RollNo = s.RollNo
OPTION (LOOP JOIN);`,
      good: `CREATE INDEX IX_Marks_RollNo ON Marks (RollNo) INCLUDE (Score);
-- Each student is now one seek, or let the optimizer pick Hash Match`,
      why: "Nested Loops runs its inner side once per outer row. Without an index, that's a full scan per row, hidden inside one innocent-looking join.",
      numbers: "Here: 5 students × 6 marks = 30 comparisons and Scan count 5. With 100,000 outer rows it's 100,000 scans.",
    },
    {
      id: "implicit-cast-join",
      name: "Implicit Cast on the Join Key",
      symptom: "An index on the join column is ignored, and the plan shows CONVERT_IMPLICIT.",
      bad: `-- Orders.CustomerCode is varchar, Customers.Code is nvarchar
SELECT o.Id FROM Orders AS o
JOIN Customers AS c ON c.Code = o.CustomerCode;`,
      good: `-- Make both columns the same type (or convert the small side once)
ALTER TABLE Orders ALTER COLUMN CustomerCode nvarchar(20) NOT NULL;`,
      why: "SQL Server converts the lower-precedence type (varchar) to the higher one (nvarchar) for every row, so it can't seek an index on the converted column.",
    },
    {
      id: "missing-join-predicate",
      name: "Missing Join Predicate",
      symptom: "Row counts explode, and the plan warns “No Join Predicate”.",
      bad: `SELECT s.Name, m.Score
FROM Students AS s, Marks AS m;   -- the WHERE was forgotten`,
      good: `SELECT s.Name, m.Score
FROM Students AS s
JOIN Marks AS m ON m.RollNo = s.RollNo;`,
      why: "Without a condition every row pairs with every row: an accidental CROSS JOIN.",
      numbers: "Here: 30 rows instead of 5. Two 10,000-row tables: 100,000,000 rows.",
    },
  ],
  compare: {
    caption: "Which join for which question?",
    columns: ["Question", "Use", "Left rows", "Right rows", "Watch out"],
    rows: [
      ["Only matching pairs", "INNER JOIN", "Matched", "Matched", "Duplicates when the key repeats"],
      ["Every row of the main table", "LEFT JOIN", "All", "Matched or NULL", "A WHERE on the right side undoes it"],
      ["Every row of the other table", "RIGHT JOIN", "Matched or NULL", "All", "Usually rewritten as a LEFT JOIN"],
      ["Everything from both", "FULL JOIN", "All", "All", "Both keys can be NULL"],
      ["Every combination", "CROSS JOIN", "× every right row", "× every left row", "Row count multiplies"],
      ["Rows that have a match", "EXISTS", "Once each", "None returned", "Never duplicates"],
      ["Rows with no match", "NOT EXISTS", "Unmatched only", "None returned", "Prefer it over NOT IN"],
      ["Top N per row", "CROSS / OUTER APPLY", "Per row", "Per row", "Runs once per left row"],
    ],
  },
  findIt: [
    {
      title: "See which algorithm SQL Server picked",
      text: "Turn on the actual execution plan (Ctrl+M in SSMS) or run with STATISTICS IO. The join operator's name is the algorithm; Scan count on the inner table says how often it was read.",
      lang: "sql",
      code: `SET STATISTICS IO ON;
SELECT s.Name, m.Score
FROM Students AS s
JOIN Marks AS m ON m.RollNo = s.RollNo;`,
    },
    {
      title: "Force each algorithm and compare",
      text: "OPTION (LOOP JOIN), (MERGE JOIN) and (HASH JOIN) force one algorithm for the whole query. The rows never change, only reads, memory and time. That makes hints a good way to learn and a poor habit in production.",
      link: { label: "Join hints (Microsoft Learn)", url: "https://learn.microsoft.com/en-us/sql/t-sql/queries/hints-transact-sql-join" },
    },
    {
      title: "Read how the optimizer reasons",
      text: "Selinger's 1979 paper is still the clearest explanation of cost-based join ordering. Microsoft's join guide covers Adaptive Join and when each operator wins.",
      link: { label: "Joins (Microsoft Learn)", url: "https://learn.microsoft.com/en-us/sql/relational-databases/performance/joins" },
    },
  ],
  takeaway: {
    justUse:
      "Start with INNER JOIN for matching pairs and LEFT JOIN when every row on the left must survive. Use EXISTS or NOT EXISTS when you only need to know whether a match exists, and keep right-table filters of a LEFT JOIN in ON.",
    cto: [
      "A join lines up rows from two tables on a shared key, like matching an admission register with a marks register by roll number.",
      "The join type decides which rows survive; the algorithm SQL Server picks (nested loops, merge or hash) decides how fast, and it picks from estimated row counts.",
      "Most join bugs are silent: a WHERE that undoes a LEFT JOIN, a repeated key that inflates totals, or a NULL that makes NOT IN return nothing.",
    ],
  },
  drills: [
    {
      id: "learn-sql-join-recall-left",
      kind: "recall",
      lang: "sql",
      prompt: "Keep every student, even those with no marks, with NULL scores for them. Which join?",
      answer: "LEFT JOIN",
      accept: ["LEFT OUTER JOIN"],
      why: "LEFT JOIN keeps every row of the left table and fills the missing right side with NULL.",
      member: "left-join",
      level: 0,
    },
    {
      id: "learn-sql-join-recall-exists",
      kind: "recall",
      lang: "sql",
      prompt: "Keep students who have at least one mark, each exactly once. Which keyword goes in WHERE?",
      answer: "EXISTS",
      why: "A semi join returns each left row once, however many matches it has.",
      member: "exists",
      level: 0,
    },
    {
      id: "learn-sql-join-recall-cross-apply",
      kind: "recall",
      lang: "sql",
      prompt: "Run a TOP (1) … ORDER BY subquery once per student, dropping students for whom it returns nothing. Which operator?",
      answer: "CROSS APPLY",
      why: "CROSS APPLY runs a correlated table expression per row; OUTER APPLY would keep the empty ones.",
      member: "cross-apply",
      level: 1,
    },
    {
      id: "learn-sql-join-recall-cross",
      kind: "recall",
      lang: "sql",
      prompt: "Which join returns every combination of rows and has no ON clause?",
      answer: "CROSS JOIN",
      why: "It returns rows of A × rows of B.",
      member: "cross-join",
      level: 0,
    },
    {
      id: "learn-sql-join-predict-where",
      kind: "predict",
      lang: "sql",
      prompt: "With the two registers above, how many rows does this return?",
      code: `SELECT s.Name, m.Score FROM Students AS s
LEFT JOIN Marks AS m ON m.RollNo = s.RollNo
WHERE m.Subject = N'Marathi';`,
      answer: "1",
      options: ["5", "1", "6", "0"],
      why: "The WHERE runs after the join and drops every row whose Subject is NULL or not Marathi: only Aarti is left.",
      level: 1,
    },
    {
      id: "learn-sql-join-predict-notin",
      kind: "predict",
      lang: "sql",
      prompt: "After a mark with a NULL roll number is added, how many rows does this return?",
      code: `INSERT Marks VALUES (NULL, N'Maths', 50);
SELECT s.Name FROM Students AS s
WHERE s.RollNo NOT IN (SELECT m.RollNo FROM Marks AS m);`,
      answer: "0",
      options: ["1", "0", "5", "An error"],
      why: "x NOT IN (…, NULL) is never true, so even Vithal, who has no marks, is not returned.",
      level: 2,
    },
    {
      id: "learn-sql-join-predict-inner",
      kind: "predict",
      lang: "sql",
      prompt: "With the two registers above, how many rows does this return?",
      code: `SELECT s.Name, m.Subject
FROM Students AS s
INNER JOIN Marks AS m ON m.RollNo = s.RollNo;`,
      answer: "5",
      options: ["4", "5", "6", "7"],
      why: "Four students have marks, but Aarti has two, so she appears twice. Vithal and roll 6 are dropped.",
      level: 0,
    },
    {
      id: "learn-sql-join-tool-count",
      kind: "tool",
      prompt: "List every customer with their number of orders, showing 0 for customers who never ordered.",
      answer: "LEFT JOIN + COUNT(o.OrderId)",
      options: ["INNER JOIN + COUNT(*)", "LEFT JOIN + COUNT(o.OrderId)", "LEFT JOIN + COUNT(*)", "CROSS JOIN + COUNT(*)"],
      why: "LEFT JOIN keeps customers without orders. COUNT(o.OrderId) skips the NULL, giving 0; COUNT(*) would count the NULL-padded row as 1.",
      level: 1,
    },
    {
      id: "learn-sql-join-tool-algorithm",
      kind: "tool",
      prompt: "Two tables of millions of rows, no useful index, neither sorted on the join key. Which join algorithm will SQL Server most likely choose?",
      answer: "Hash Match",
      options: ["Nested Loops", "Merge Join", "Hash Match", "Adaptive Join"],
      why: "Nested Loops would scan the inner side millions of times, and Merge Join would need two big sorts. Hash Match reads each input once.",
      level: 2,
    },
    {
      id: "learn-sql-join-spot-where",
      kind: "spot",
      lang: "sql",
      prompt: "Customers without a paid order disappear. Which line causes it?",
      code: `SELECT c.Name, o.Total
FROM Customers AS c
LEFT JOIN Orders AS o ON o.CustomerId = c.Id
WHERE o.Status = 'Paid';`,
      line: 3,
      pattern: "WHERE Undoes the LEFT JOIN",
      why: "For customers with no orders o.Status is NULL, so the WHERE drops them. Move the condition into ON.",
      level: 1,
    },
    {
      id: "learn-sql-join-spot-fanout",
      kind: "spot",
      lang: "sql",
      prompt: "Aarti's fees come out doubled. Which line causes it?",
      code: `SELECT s.Name, SUM(f.Amount) AS Fees
FROM Students AS s
JOIN Fees AS f ON f.RollNo = s.RollNo
JOIN Marks AS m ON m.RollNo = s.RollNo
GROUP BY s.Name;`,
      line: 3,
      pattern: "Join Fan-out",
      why: "Aarti has two marks, so each of her fee rows appears twice before SUM runs.",
      level: 2,
    },
  ],
  sqlSetup: setup,
} satisfies Topic;

export default joins;
