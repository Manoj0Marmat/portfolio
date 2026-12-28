export type Language = "cs" | "sql";
export type Lesson = {
  id: string;
  group: string;
  name: string;
  pattern: string;
  use: string;
  before: string;
  answer: string;
  after: string;
  result: string;
  tip: string;
};

function parse(lang: Language, source: string) {
  let group = "";
  const lessons: Lesson[] = [];
  for (const row of source.trim().split(/\r?\n/)) {
    if (row.startsWith("#")) {
      group = row.slice(1);
      continue;
    }
    const [name, use, code, result, tip, pattern] = row.split("|");
    const [before, answer, after] = code.replaceAll("\\n", "\n").split("~");
    lessons.push({
      id: lang + "-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      group,
      name,
      pattern,
      use,
      before,
      answer,
      after,
      result,
      tip,
    });
  }
  return lessons;
}
export function matches(lang: Language, raw: string, expected: string) {
  // Ignore layout while keeping punctuation, token boundaries and quoted values.
  const tokens = (s: string) =>
    s
      .trim()
      .replace(/;$/, "")
      .match(/'(?:''|[^'])*'|"[^"]*"|\w+|=>|\?\?|==|!=|<=|>=|\.\.|\S/g)
      ?.map((t) => (lang === "sql" && !/^['"]/.test(t) ? t.toLowerCase() : t));
  return JSON.stringify(tokens(raw)) === JSON.stringify(tokens(expected));
}
export const catalog = {
  cs: parse(
    "cs",
    String.raw`
#Arrays & sorting
Array.Sort|Put numbers in ascending order in place.|int[] a = [4, 1, 3];\n~Array.Sort(a)~;|a → [1, 3, 4]|This changes the original array. Use OrderBy to keep it.|Array.Sort(array)
Array.Reverse|Reverse the order of items without sorting.|int[] a = [4, 1, 3];\n~Array.Reverse(a)~;|a → [3, 1, 4]|The method returns void.|Array.Reverse(array)
Array.IndexOf|Find the first position of a value in unsorted data.|int[] a = [7, 3, 7];\nint i = ~Array.IndexOf(a, 7)~;|i → 0|A missing value returns -1. Check before indexing.|Array.IndexOf(array, value)
Array.BinarySearch|Look up a value in a sorted array.|int[] a = [2, 5, 8];\nint i = ~Array.BinarySearch(a, 5)~;|i → 1|A negative result encodes the insertion point. Use the same ordering as the sort.|Array.BinarySearch(sortedArray, value)
Array.Fill|Initialize a dynamic programming table with a sentinel.|int[] dp = new int[3];\n~Array.Fill(dp, -1)~;|dp → [-1, -1, -1]|For a reference type, all cells receive the same reference.|Array.Fill(array, value)
Range slice|Copy a section ending just before index 3.|int[] a = [2, 5, 8, 9];\nint[] part = ~a[1..3]~;|part → [5, 8]|The upper bound is exclusive. An array slice allocates a copy.|array[start..endExclusive]
Index from end|Read the final item without calculating the length.|int[] a = [2, 5, 8];\nint last = ~a[^1]~;|last → 8|Check that the array has an item. ^0 is past the end.|array[^offsetFromEnd]
Array.Copy|Copy two values into an existing buffer.|int[] a = [4, 5, 6];\nint[] b = new int[2];\n~Array.Copy(a, b, 2)~;|b → [4, 5]|Nested objects are shared in a shallow copy.|Array.Copy(source, destination, length)
#Strings
IsNullOrWhiteSpace|Reject missing or blank form input.|string name = "  ";\nbool blank = ~string.IsNullOrWhiteSpace(name)~;|blank → true|IsNullOrEmpty accepts whitespace as content.|string.IsNullOrWhiteSpace(value)
Trim|Remove surrounding whitespace from a user ID.|string id = ~"  AB  ".Trim()~;|id → "AB"|Internal spaces stay in place.|text.Trim()
Split|Parse a comma-separated list of simple tags.|string[] tags = ~"a,,b".Split(',', StringSplitOptions.RemoveEmptyEntries)~;|tags → ["a", "b"]|Quoted CSV fields need a proper CSV parser.|text.Split(separator, options)
Join|Build a readable label from several parts.|string[] tags = ["C#", "SQL"];\nstring title = ~string.Join(" / ", tags)~;|title → "C# / SQL"|Use parameters for SQL values.|string.Join(separator, values)
Substring|Extract two characters starting at index 1.|string part = ~"ABCDE".Substring(1, 2)~;|part → "BC"|The second argument is a length.|text.Substring(startIndex, length)
Replace|Remove separators from a product code.|string code = ~"A-2-B".Replace("-", "")~;|code → "A2B"|Strings are immutable. Keep the returned value.|text.Replace(oldValue, newValue)
StartsWith|Check a protocol prefix without culture rules.|bool ok = ~"API/v2".StartsWith("api/", StringComparison.OrdinalIgnoreCase)~;|ok → true|Use ordinal comparisons for identifiers.|text.StartsWith(prefix, comparison)
TryParse|Validate an integer from a text field.|bool ok = ~int.TryParse("42", out int n)~;|ok → true, n → 42|Always check the boolean. Zero is a valid input too.|int.TryParse(text, out int value)
StringBuilder.Append|Build text in repeated steps.|var b = new System.Text.StringBuilder();\n~b.Append("ID").Append(7)~;|b.ToString() → "ID7"|For a single short label, interpolation is simpler.|builder.Append(value)
#Collections
List.Add|Grow a list without knowing its final size.|var ids = new List<int>();\n~ids.Add(7)~;|ids → [7]|Use Count for list size.|list.Add(item)
List.AddRange|Append a batch of results.|var ids = new List<int> { 1 };\n~ids.AddRange(new[] { 2, 3 })~;|ids → [1, 2, 3]|Duplicates remain.|list.AddRange(items)
List.RemoveAll|Remove every invalid item using a predicate.|var ids = new List<int> { -1, 2, 0 };\nint removed = ~ids.RemoveAll(x => x <= 0)~;|removed → 2, ids → [2]|The return value is the number removed.|list.RemoveAll(item => condition)
Dictionary.TryGetValue|Read a value that might be missing in one lookup.|var stock = new Dictionary<string, int> { ["A"] = 4 };\nbool found = ~stock.TryGetValue("A", out int qty)~;|found → true, qty → 4|A missing key assigns the default value.|map.TryGetValue(key, out var value)
Dictionary.TryAdd|Keep the first index of a repeated value.|var first = new Dictionary<int, int> { [5] = 0 };\nbool added = ~first.TryAdd(5, 3)~;|added → false, first[5] → 0|An indexer assignment would overwrite the original index.|map.TryAdd(key, value)
GetValueOrDefault|Count occurrences without a separate initialization branch.|var freq = new Dictionary<int, int>();\nfreq[7] = ~freq.GetValueOrDefault(7)~ + 1;|freq[7] → 1|Reading the default alone does not insert the key.|map.GetValueOrDefault(key)
HashSet.Add|Detect a duplicate while scanning a sequence.|var seen = new HashSet<int> { 3 };\nbool fresh = ~seen.Add(3)~;|fresh → false|Add reports whether an item was inserted.|set.Add(item)
HashSet.Contains|Check if a user has a role across repeated lookups.|var roles = new HashSet<string> { "Admin" };\nbool ok = ~roles.Contains("Admin")~;|ok → true|Pick a suitable string comparer when constructing the set.|set.Contains(item)
Stack.Push|Save the latest opening bracket.|var stack = new Stack<char>();\n~stack.Push('(')~;|stack.Peek() → '('|Peek reads without removing.|stack.Push(item)
Stack.TryPop|Remove the newest unmatched item safely.|var stack = new Stack<int>(new[] { 2, 7 });\nbool ok = ~stack.TryPop(out int n)~;|ok → true, n → 7|The most recently pushed item leaves first.|stack.TryPop(out var item)
Queue.Enqueue|Schedule a node for breadth-first search.|var q = new Queue<int>();\n~q.Enqueue(5)~;|q.Peek() → 5|Mark a node visited when enqueuing to avoid duplicate work.|queue.Enqueue(item)
Queue.TryDequeue|Take the oldest queued task safely.|var q = new Queue<int>(new[] { 2, 7 });\nbool ok = ~q.TryDequeue(out int n)~;|ok → true, n → 2|An empty queue returns false.|queue.TryDequeue(out var item)
PriorityQueue.Enqueue|Choose the task with the lowest numeric priority.|var q = new PriorityQueue<string, int>();\nq.Enqueue("later", 9);\n~q.Enqueue("now", 1)~;|q.Dequeue() → "now"|Equal priorities have no guaranteed FIFO order.|queue.Enqueue(item, priority)
#LINQ
Where|Keep only positive amounts.|int[] a = [-2, 0, 5];\nvar result = ~a.Where(x => x > 0)~.ToArray();|result → [5]|Filtering is deferred until enumeration.|source.Where(item => condition)
Select|Transform each value into its square.|int[] a = [2, 3];\nvar result = ~a.Select(x => x * x)~.ToArray();|result → [4, 9]|Use Where to remove items.|source.Select(item => projection)
SelectMany|Flatten nested batches.|int[][] a = [[1, 2], [3]];\nvar result = ~a.SelectMany(batch => batch)~.ToArray();|result → [1, 2, 3]|The original batch boundaries disappear.|source.SelectMany(item => collection)
Any|Stop after finding one matching value.|int[] a = [1, -2, 3];\nbool found = ~a.Any(x => x < 0)~;|found → true|Avoid counting all matches when only existence matters.|source.Any(item => condition)
All|Check every item against a rule.|int[] a = [2, 4];\nbool even = ~a.All(x => x % 2 == 0)~;|even → true|An empty sequence also returns true.|source.All(item => condition)
FirstOrDefault|Return the first match with a fallback.|int[] a = [2, 4];\nint match = ~a.FirstOrDefault(x => x > 5, -1)~;|match → -1|Choose a fallback distinguishable from valid values.|source.FirstOrDefault(item => condition, fallback)
SingleOrDefault|Require at most one matching value.|int[] a = [2, 4];\nint match = ~a.SingleOrDefault(x => x == 4)~;|match → 4|Multiple matches throw an exception.|source.SingleOrDefault(item => condition)
Distinct|Deduplicate IDs before counting them.|int[] a = [2, 2, 4];\nint n = ~a.Distinct()~.Count();|n → 2|Equality rules determine duplicates.|source.Distinct()
GroupBy|Count repeated values per key.|int[] a = [2, 2, 4];\nvar counts = ~a.GroupBy(x => x)~.ToDictionary(g => g.Key, g => g.Count());|counts → {2: 2, 4: 1}|A dictionary counter can use less memory for large inputs.|source.GroupBy(item => key)
OrderByDescending|Get the two largest values.|int[] a = [2, 9, 3];\nvar top = ~a.OrderByDescending(x => x)~.Take(2).ToArray();|top → [9, 3]|Use Max when you only need the largest value.|source.OrderByDescending(item => key)
ThenBy|Sort by length, then alphabetically.|string[] a = ["bb", "aa", "z"];\nvar result = a.OrderBy(s => s.Length)~.ThenBy(s => s)~.ToArray();|result → ["z", "aa", "bb"]|A second OrderBy changes the primary key.|ordered.ThenBy(item => secondKey)
Skip and Take|Read page two of ordered results, two per page.|int[] a = [1, 2, 3, 4, 5];\nvar page = ~a.Skip(2).Take(2)~.ToArray();|page → [3, 4]|Database pagination needs a stable, unique order.|ordered.Skip(offset).Take(pageSize)
ToDictionary|Build a lookup from unique IDs.|int[] ids = [2, 3];\nvar map = ~ids.ToDictionary(x => x, x => x * 10)~;|map[2] → 20|Duplicate keys throw. Group duplicates first.|source.ToDictionary(item => key, item => value)
Aggregate|Fold a series into a running product.|int[] a = [2, 3, 4];\nint product = ~a.Aggregate(1, (acc, x) => acc * x)~;|product → 24|The seed is returned for an empty sequence.|source.Aggregate(seed, (acc, item) => nextValue)
#Backend patterns
Null coalescing|Supply a fallback for a missing value.|string? name = null;\nstring label = ~name ?? "Guest"~;|label → "Guest"|An empty string still counts as a value.|nullableValue ?? fallback
Pattern matching|Check a runtime type and bind its value.|object item = 12;\nint value = ~item is int n ? n : 0~;|value → 12|This does not parse numeric strings.|value is Type variable ? ifTrue : ifFalse
Tuple swap|Swap two pointers without a temporary variable.|int left = 1, right = 8;\n~(left, right) = (right, left)~;|left → 8, right → 1|The right side is evaluated before assignment.|(a, b) = (b, a)
Task.WhenAll|Await independent asynchronous operations together.|var a = Task.FromResult(3);\nvar b = Task.FromResult(4);\nint[] values = ~await Task.WhenAll(a, b)~;|values → [3, 4]|Results follow input order. Avoid concurrent operations on a shared DbContext.|await Task.WhenAll(tasks)
Task.WhenAny|Find which operation finished first.|var a = Task.FromResult(7);\nTask<int> first = ~await Task.WhenAny(a)~;\nint n = await first;|n → 7|Await the winning task to observe its result or exception.|await Task.WhenAny(tasks)
CancellationToken|Stop work when the caller requests cancellation.|var token = new CancellationToken(true);\n~token.ThrowIfCancellationRequested()~;|Throws OperationCanceledException|Cancellation is cooperative. Pass the token to downstream calls.|token.ThrowIfCancellationRequested()
Using declaration|Dispose a resource when leaving the current scope.|~using var stream = new System.IO.MemoryStream()~;\nstream.WriteByte(7);|stream.Length → 1 before disposal|Use await using for asynchronous disposal.|using var resource = new Resource()
Math.Max|Keep the largest result seen during a scan.|int best = 4;\nbest = ~Math.Max(best, 9)~;|best → 9|For all-negative input, initializing best to zero can be wrong.|Math.Max(first, second)
`,
  ),
  sql: parse(
    "sql",
    String.raw`
#Filtering & joins
TOP|Fetch the two largest order IDs.|SELECT ~TOP (2)~ Id FROM Orders ORDER BY Id DESC;|IDs 1, 2, 3 → 3, 2|Without ORDER BY the selected rows are unpredictable.|SELECT TOP (n) columns FROM source ORDER BY sortKey
DISTINCT|List the unique customer IDs represented in orders.|SELECT ~DISTINCT CustomerId~ FROM Orders;|IDs 1, 1, 2 → 1 and 2|Distinctness applies to the whole selected row.|SELECT DISTINCT columns FROM source
WHERE|Filter rows before aggregation.|SELECT Id FROM Orders ~WHERE Amount >= 100~;|Amounts 90, 100 → only the second row|NULL comparisons do not evaluate to true.|WHERE condition
BETWEEN|Filter an inclusive numeric range.|SELECT Id FROM Orders WHERE Amount ~BETWEEN 10 AND 20~;|Amounts 9, 10, 20 → 10 and 20 qualify|For timestamp ranges use an exclusive upper bound.|expression BETWEEN lower AND upper
LIKE|Find names starting with a prefix.|SELECT Name FROM Customers WHERE Name ~LIKE 'Ma%'~;|Manoj, Omar → Manoj|A leading wildcard often prevents an efficient index seek.|expression LIKE pattern
IS NULL|Find orders which have not shipped.|SELECT Id FROM Orders WHERE ShippedAt ~IS NULL~;|NULL → included|Equality to NULL does not work as a missing-value test.|expression IS NULL
IN|Keep a short list of allowed statuses.|SELECT Id FROM Orders WHERE Status ~IN ('Paid', 'Sent')~;|Paid, New → Paid qualifies|A NULL in a NOT IN subquery can suppress all matches.|expression IN (value1, value2)
INNER JOIN|Return orders that match known customers.|SELECT o.Id, c.Name FROM Orders o\n~INNER JOIN Customers c ON c.Id = o.CustomerId~;|One customer with two orders → two rows|A nonunique join key can multiply rows.|INNER JOIN source ON condition
LEFT JOIN|List every customer, including those without paid orders.|SELECT c.Id, o.Id FROM Customers c\n~LEFT JOIN Orders o ON o.CustomerId = c.Id~ AND o.Status = 'Paid';|No paid orders → customer ID with NULL order ID|Putting the status test in WHERE removes unmatched customers.|LEFT JOIN source ON condition
FULL OUTER JOIN|Reconcile two lists and keep unmatched keys on both sides.|SELECT a.Id, b.Id FROM A a\n~FULL OUTER JOIN B b ON a.Id = b.Id~;|A = 1, 2 and B = 2, 3 → (1,NULL), (2,2), (NULL,3)|Duplicate keys generate multiple matches.|FULL OUTER JOIN source ON condition
EXISTS|Find customers with at least one order.|SELECT c.Id FROM Customers c WHERE ~EXISTS (SELECT 1 FROM Orders o WHERE o.CustomerId = c.Id)~;|Three orders for one customer → one customer row|Correlate the inner query to the current outer row.|EXISTS (SELECT 1 FROM source WHERE condition)
NOT EXISTS|Find customers who never ordered.|SELECT c.Id FROM Customers c WHERE ~NOT EXISTS (SELECT 1 FROM Orders o WHERE o.CustomerId = c.Id)~;|Customers 1, 2 and orders for 1 → 2|Unlike NOT IN, unrelated NULL keys do not invalidate this test.|NOT EXISTS (SELECT 1 FROM source WHERE condition)
CROSS APPLY|Get each customer's latest order, excluding customers without orders.|SELECT c.Id, x.Id FROM Customers c\n~CROSS APPLY~ (SELECT TOP (1) o.Id FROM Orders o WHERE o.CustomerId = c.Id ORDER BY o.CreatedAt DESC, o.Id DESC) x;|Two orders → only the latest one|Include a tie-breaker when timestamps can match.|CROSS APPLY (correlatedQuery) AS alias
OUTER APPLY|Keep customers even when their latest-order lookup returns no row.|SELECT c.Id, x.Id FROM Customers c\n~OUTER APPLY~ (SELECT TOP (1) o.Id FROM Orders o WHERE o.CustomerId = c.Id ORDER BY o.Id DESC) x;|No orders → customer ID and NULL|Use the appropriate business order. An ID is not always chronological.|OUTER APPLY (correlatedQuery) AS alias
#Aggregation & sets
COUNT|Count only rows with a shipping date.|SELECT ~COUNT(ShippedAt)~ FROM Orders;|Three rows, one NULL → 2|COUNT(*) includes the NULL row.|COUNT(expression)
COUNT_BIG|Count very large result sets.|SELECT ~COUNT_BIG(*)~ FROM Orders;|Three rows → bigint value 3|COUNT returns int and can overflow.|COUNT_BIG(*)
SUM|Total all non-null amounts.|SELECT ~SUM(Amount)~ FROM Orders;|5, NULL, 7 → 12|No matching rows returns NULL.|SUM(expression)
AVG|Calculate a fractional average from integers.|SELECT ~AVG(CAST(Score AS decimal(10,2)))~ FROM Results;|1, 2 → 1.5|AVG over int returns an integer.|AVG(expression)
MIN|Find the earliest recorded order date.|SELECT ~MIN(CreatedAt)~ FROM Orders;|Jan 4 and Jan 7 → Jan 4|This returns the date alone. Use ordering to get the matching row.|MIN(expression)
MAX|Get the highest salary.|SELECT ~MAX(Salary)~ FROM Employee;|70, 90 → 90|Several employees may share that salary.|MAX(expression)
GROUP BY|Compute one total per account.|SELECT AccountId, SUM(Amount) FROM Ledger\n~GROUP BY AccountId~;|Account 4 has 10 and -3 → (4, 7)|Every selected nonaggregate column must be grouped or derived from grouped columns.|GROUP BY key
HAVING|Keep only customers with repeat orders.|SELECT CustomerId FROM Orders GROUP BY CustomerId\n~HAVING COUNT(*) > 1~;|Customer IDs 1, 1, 2 → 1|Use WHERE for individual input rows.|HAVING aggregateCondition
CASE|Map numeric values to business labels.|SELECT ~CASE WHEN 85 >= 80 THEN 'High' ELSE 'Low' END~;|High|The first matching branch wins.|CASE WHEN condition THEN result ELSE fallback END
UNION ALL|Combine live and archived rows while keeping duplicates.|SELECT Id FROM LiveOrders ~UNION ALL~ SELECT Id FROM ArchiveOrders;|1, 2 plus 2 → 1, 2, 2|Use UNION if duplicate elimination is necessary.|query1 UNION ALL query2
INTERSECT|Find distinct IDs appearing in both lists.|SELECT Id FROM A ~INTERSECT~ SELECT Id FROM B;|1, 2 and 2, 3 → 2|Columns are matched by position.|query1 INTERSECT query2
EXCEPT|Find distinct source keys missing from a target.|SELECT Id FROM A ~EXCEPT~ SELECT Id FROM B;|1, 2 minus 2, 3 → 1|Direction matters. Reversing the inputs gives 3.|query1 EXCEPT query2
#Windows & paging
ROW_NUMBER|Assign a unique row number per customer, newest first.|SELECT Id, ~ROW_NUMBER() OVER (PARTITION BY CustomerId ORDER BY CreatedAt DESC, Id DESC)~ AS rn FROM Orders;|Two orders for one customer → newest 1, older 2|Use a CTE or subquery before filtering on rn.|ROW_NUMBER() OVER (PARTITION BY groupKey ORDER BY sortKey)
RANK|Rank salaries with gaps after ties.|SELECT Salary, ~RANK() OVER (ORDER BY Salary DESC)~ AS r FROM Employee;|90, 90, 70 → 1, 1, 3|Use DENSE_RANK when the next distinct value should be 2.|RANK() OVER (ORDER BY sortKey)
DENSE_RANK|Rank distinct salaries without gaps.|SELECT Salary, ~DENSE_RANK() OVER (ORDER BY Salary DESC)~ AS r FROM Employee;|90, 90, 70 → 1, 1, 2|Returning the top two ranks can yield more than two rows.|DENSE_RANK() OVER (ORDER BY sortKey)
LAG|Compare a transaction with the previous one.|SELECT Id, ~LAG(Amount) OVER (PARTITION BY AccountId ORDER BY Id)~ AS prev FROM Ledger;|Amounts 10, 7 → NULL, 10|The first row has no predecessor by default.|LAG(value, offset, fallback) OVER (ORDER BY sortKey)
LEAD|Find the next login time per user.|SELECT UserId, ~LEAD(AtUtc) OVER (PARTITION BY UserId ORDER BY AtUtc)~ AS nextAt FROM Logins;|Days 1, 4 → 4, NULL|The final row has no successor.|LEAD(value, offset, fallback) OVER (ORDER BY sortKey)
Running SUM|Maintain an account balance after each entry.|SELECT Id, SUM(Amount) OVER (PARTITION BY AccountId ORDER BY Id ~ROWS UNBOUNDED PRECEDING~) AS balance FROM Ledger;|10, -3, 5 → 10, 7, 12|Use a unique order and an explicit frame for row-by-row accumulation.|SUM(value) OVER (ORDER BY sortKey ROWS UNBOUNDED PRECEDING)
Moving AVG|Average the current and previous two observations.|SELECT Id, AVG(Amount) OVER (ORDER BY Id ~ROWS BETWEEN 2 PRECEDING AND CURRENT ROW~) FROM Ledger;|3, 6, 9 → third average 6|A row window can span irregular time periods.|AVG(value) OVER (ORDER BY sortKey ROWS BETWEEN n PRECEDING AND CURRENT ROW)
CTE|Name an intermediate query and filter its aggregate.|;~WITH Totals AS (SELECT CustomerId, SUM(Amount) AS total FROM Orders GROUP BY CustomerId)~\nSELECT * FROM Totals WHERE total > 100;|Customer totals 80 and 120 → only 120 qualifies|The CTE is scoped to the next statement. It is not automatically materialized.|WITH name AS (query) SELECT columns FROM name
OFFSET FETCH|Load page two with ten rows per page.|SELECT Id FROM Orders ORDER BY Id\n~OFFSET 10 ROWS FETCH NEXT 10 ROWS ONLY~;|IDs 1 through 30 → 11 through 20|Deep offsets may be slow. Consider seeking from the last key.|ORDER BY sortKey OFFSET n ROWS FETCH NEXT size ROWS ONLY
#Nulls & conversions
ISNULL|Supply a replacement for one missing expression.|SELECT ~ISNULL(CAST(NULL AS int), 0)~;|0|The first argument usually determines the result type and length.|ISNULL(expression, replacement)
COALESCE|Choose the first available contact value.|SELECT ~COALESCE(NULL, 'email', 'phone')~;|email|Result type follows SQL Server type precedence.|COALESCE(expression1, expression2, ...)
NULLIF|Avoid dividing by zero.|SELECT 100.0 / ~NULLIF(0, 0)~;|NULL|Decide whether missing ratios should stay NULL in reports.|NULLIF(first, second)
TRY_CONVERT|Import messy numbers without failing on ordinary conversion errors.|SELECT ~TRY_CONVERT(int, 'oops')~;|NULL|Explicitly disallowed conversions can still fail.|TRY_CONVERT(type, expression)
CONVERT|Format a date as ISO text for export.|SELECT ~CONVERT(char(10), DATEFROMPARTS(2026, 3, 4), 23)~;|2026-03-04|Keep native dates for indexed comparisons.|CONVERT(type, expression, style)
ROUND|Round a monetary value to two decimal places.|SELECT ~ROUND(12.345, 2)~;|12.350|Rounding does not by itself change the decimal scale.|ROUND(number, decimalPlaces)
#Dates & text
DATEADD|Calculate a follow-up date seven days later.|SELECT ~DATEADD(day, 7, DATEFROMPARTS(2026, 1, 1))~;|2026-01-08|Adding a month may clamp to the end of the target month.|DATEADD(datepart, number, date)
DATEDIFF|Count crossed calendar day boundaries.|SELECT ~DATEDIFF(day, '20260101', '20260103')~;|2|A midnight boundary counts even if only a second elapsed.|DATEDIFF(datepart, startDate, endDate)
EOMONTH|Find the closing date of a billing month.|SELECT ~EOMONTH('20240210')~;|2024-02-29|Use the first day of the next month as an exclusive timestamp bound.|EOMONTH(date)
DATEFROMPARTS|Build a typed date from numeric components.|SELECT ~DATEFROMPARTS(2026, 4, 5)~;|2026-04-05|Invalid dates raise an error.|DATEFROMPARTS(year, month, day)
CHARINDEX|Find the first delimiter in an email address.|SELECT ~CHARINDEX('@', 'abc@site')~;|4|Positions start at 1. A missing match returns 0.|CHARINDEX(needle, text)
SUBSTRING|Extract a fixed-width code.|SELECT ~SUBSTRING('ABCDE', 2, 2)~;|BC|SQL Server starts at 1. C# starts at 0.|SUBSTRING(text, start, length)
LEN|Measure text excluding trailing spaces.|SELECT ~LEN('abc  ')~;|3|DATALENGTH counts bytes and includes trailing spaces.|LEN(text)
STRING_AGG|Combine customer tags into a sorted list.|SELECT ~STRING_AGG(Tag, ',') WITHIN GROUP (ORDER BY Tag)~ FROM Tags;|b, a → a,b|SQL Server 2017+. NULL items are skipped.|STRING_AGG(expression, separator) WITHIN GROUP (ORDER BY sortKey)
STRING_SPLIT|Convert comma-separated codes to rows.|SELECT value FROM ~STRING_SPLIT('a,b', ',')~;|Two rows containing a and b|Requires compatibility level 130 or later. Order is not guaranteed.|STRING_SPLIT(text, separator)
CONCAT|Build a label even if one component is missing.|SELECT ~CONCAT('ID-', NULL, 7)~;|ID-7|NULL becomes an empty string and may hide missing data.|CONCAT(value1, value2, ...)
TRIM|Clean leading and trailing spaces in imported values.|SELECT ~TRIM('  ABC  ')~;|ABC|SQL Server 2017+. The default removes spaces, not every whitespace character.|TRIM(text)
`,
  ),
};
