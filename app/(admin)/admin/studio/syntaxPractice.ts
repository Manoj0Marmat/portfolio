import type { Lesson } from "./lessons";

type Practice = {
  code: string;
  setup: string;
  task: string;
  target: string;
  adapted: boolean;
};

// Each task starts from a clean copy of the example. Keep keys stable across reordering.
const csharp: Record<string, [string, string, string]> = {
  "array-sort": ["@a", "Sort the same array in descending order.", "4, 3, 1"],
  "array-reverse": ["@a", "Reverse only the first two elements.", "1, 4, 3"],
  "array-indexof": ["i", "Search for 7 starting at index 1.", "2"],
  "array-binarysearch": ["i", "Find the index of 8 in the sorted array.", "2"],
  "array-fill": ["@dp", "Fill only the final two cells with -1.", "0, -1, -1"],
  "range-slice": ["@part", "Slice the first three values.", "2, 5, 8"],
  "index-from-end": ["last", "Read the second value from the end.", "5"],
  "array-copy": ["@b", "Copy the last two values into b.", "5, 6"],
  isnullorwhitespace: [
    "blank",
    "Test a name containing a letter surrounded by spaces.",
    "False",
  ],
  trim: [
    "id",
    "Remove only leading whitespace, then print the length of the result.",
    "4",
  ],
  split: ["@tags", "Keep the empty entry between the commas.", "a, , b"],
  join: ["title", "Join the tags with a hyphen and no spaces.", "C#-SQL"],
  substring: ["part", "Extract the final three letters.", "CDE"],
  replace: ["code", "Replace every hyphen with an underscore.", "A_2_B"],
  startswith: ["ok", "Use a case-sensitive ordinal comparison.", "False"],
  tryparse: [
    '$"{ok}: {n}"',
    "Parse the invalid input 42x and print success and value.",
    "False: 0",
  ],
  "stringbuilder-append": [
    "b",
    "Append a hyphen between ID and the number.",
    "ID-7",
  ],
  "list-add": ["@ids", "Append 9 after 7.", "7, 9"],
  "list-addrange": [
    "@ids",
    "Append a batch containing 4, 5 and 6 instead.",
    "1, 4, 5, 6",
  ],
  "list-removeall": ["@ids", "Remove only negative values. Keep zero.", "2, 0"],
  "dictionary-trygetvalue": [
    '$"{found}: {qty}"',
    "Look up missing product B.",
    "False: 0",
  ],
  "dictionary-tryadd": ["added", "Try adding the unused key 6.", "True"],
  getvalueordefault: ["freq[7]", "Count a second occurrence of 7.", "2"],
  "hashset-add": [
    "fresh",
    "Insert a value that is absent from the set.",
    "True",
  ],
  "hashset-contains": [
    "ok",
    "Check whether the set contains lowercase admin.",
    "False",
  ],
  "stack-push": [
    "stack.Peek()",
    "Push a closing parenthesis after the opening one and inspect the top.",
    ")",
  ],
  "stack-trypop": ["n", "Pop twice and print the second value removed.", "2"],
  "queue-enqueue": ["@q", "Enqueue 8 after 5. Print in FIFO order.", "5, 8"],
  "queue-trydequeue": ["n", "Dequeue twice and print the second value.", "7"],
  "priorityqueue-enqueue": [
    "q.Dequeue()",
    "Give later a higher priority than now by lowering its number.",
    "later",
  ],
  where: ["@result", "Include zero as well as positive numbers.", "0, 5"],
  select: ["@result", "Project each value to its cube.", "8, 27"],
  selectmany: [
    "@result",
    "Flatten the batches and keep only odd values.",
    "1, 3",
  ],
  any: ["found", "Check for any value greater than 3.", "False"],
  all: ["even", "Check whether every number is divisible by 4.", "False"],
  firstordefault: [
    "match",
    "Return the first number greater than 2 with the same fallback.",
    "4",
  ],
  singleordefault: [
    "match",
    "Search for 9 and use the default integer when absent.",
    "0",
  ],
  distinct: ["n", "Count distinct remainders after division by two.", "1"],
  groupby: [
    "counts[2]",
    "Group by parity and print the size of the even group.",
    "3",
  ],
  orderbydescending: ["@top", "Take just the largest value.", "9"],
  thenby: [
    "@result",
    "Keep length ascending but break ties in descending alphabetical order.",
    "z, bb, aa",
  ],
  "skip-and-take": ["@page", "Read page three with the same page size.", "5"],
  todictionary: ["map[3]", "Map each ID to its square and look up ID 3.", "9"],
  aggregate: ["product", "Use a zero seed and accumulate the sum.", "9"],
  "null-coalescing": [
    "label",
    "Supply an empty string instead of null. Print the resulting label length.",
    "0",
  ],
  "pattern-matching": [
    "value",
    "Pass the string 12 instead of an integer to the same pattern.",
    "0",
  ],
  "tuple-swap": [
    '$"{left}, {right}"',
    "Swap the two numbers a second time.",
    "1, 8",
  ],
  "task-whenall": ["@values", "Pass task b before task a.", "4, 3"],
  "task-whenany": [
    "n",
    "Have the completed task return 12. Await the winner and double its value.",
    "24",
  ],
  cancellationtoken: [
    "",
    "Create a token without cancellation so execution reaches the next line.",
    "Continued",
  ],
  "using-declaration": [
    "stream.Length",
    "Write two more bytes and inspect the stream length.",
    "3",
  ],
  "math-max": ["best", "Compare the current best with -9 instead of 9.", "4"],
};

function csExample(id: string, source: string, print: string) {
  if (id === "cancellationtoken")
    return (
      source.split("\n")[0] +
      '\ntry\n{\n    token.ThrowIfCancellationRequested();\n    Console.WriteLine("Continued");\n}\ncatch (OperationCanceledException)\n{\n    Console.WriteLine("Cancelled");\n}'
    );
  const value = print.startsWith("@")
    ? 'string.Join(", ", ' + print.slice(1) + ")"
    : print;
  const body = source + "\nConsole.WriteLine(" + value + ");";
  return source.includes("await ")
    ? "async Task Demo()\n{\n    " +
        body.replaceAll("\n", "\n    ") +
        "\n}\nDemo().GetAwaiter().GetResult();"
    : body;
}

const orders =
  "CREATE TABLE Orders(Id INTEGER PRIMARY KEY, CustomerId INT, Amount INT, Status TEXT, CreatedAt TEXT, ShippedAt TEXT);\nINSERT INTO Orders VALUES\n  (1,1,10,'Paid','2026-01-04','2026-01-05'),\n  (2,1,70,'Sent','2026-01-07','2026-01-08'),\n  (3,2,120,'New','2026-01-06',NULL);";
const customers =
  "CREATE TABLE Customers(Id INT, Name TEXT);\nINSERT INTO Customers VALUES (1,'Manoj'),(2,'Omar'),(3,'Maya');";
const joined = customers + "\n" + orders;
const sets =
  "CREATE TABLE A(Id INT); INSERT INTO A VALUES (1),(2);\nCREATE TABLE B(Id INT); INSERT INTO B VALUES (2),(3);";
const staff =
  "CREATE TABLE Employee(Salary INT); INSERT INTO Employee VALUES (90),(90),(70);";
const ledger =
  "CREATE TABLE Ledger(Id INT, AccountId INT, Amount INT);\nINSERT INTO Ledger VALUES (1,4,10),(2,4,-3),(3,4,5);";
const page =
  "CREATE TABLE Orders(Id INT);\nWITH RECURSIVE seq(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM seq WHERE n<30) INSERT INTO Orders SELECT n FROM seq;";
const sql: Record<string, [string, string, string, string?]> = {
  top: [
    orders,
    "Return only the largest order ID.",
    "3",
    "SELECT Id FROM Orders ORDER BY Id DESC LIMIT 2;",
  ],
  distinct: [orders, "List distinct customer IDs in descending order.", "2\n1"],
  where: [orders, "Return IDs with amounts below 100, ordered by ID.", "1\n2"],
  between: [
    "CREATE TABLE Orders(Id INT, Amount INT); INSERT INTO Orders VALUES (1,9),(2,10),(3,20);",
    "Return IDs with amounts from 9 through 10, ordered by ID.",
    "1\n2",
  ],
  like: [customers, "Find names ending in ar.", "Omar"],
  "is-null": [orders, "List shipped order IDs in ascending order.", "1\n2"],
  in: [
    orders,
    "Select IDs with status New or Sent in ascending order.",
    "2\n3",
  ],
  "inner-join": [
    joined,
    "Return order ID and customer name for Sent orders only.",
    "2 | Manoj",
  ],
  "left-join": [
    joined,
    "Join only New orders while keeping every customer. Order by customer ID.",
    "1 | NULL\n2 | 3\n3 | NULL",
  ],
  "full-outer-join": [
    sets,
    "Keep only unmatched pairs, ordered by COALESCE(a.Id,b.Id).",
    "1 | NULL\nNULL | 3",
  ],
  exists: [joined, "Find customers with at least one Sent order.", "1"],
  "not-exists": [
    joined,
    "Find customers with no Paid orders, sorted by ID.",
    "2\n3",
  ],
  "cross-apply": [
    joined,
    "Return the earliest order for each customer with orders. Sort by customer ID.",
    "1 | 1\n2 | 3",
    "SELECT c.Id, o.Id FROM Customers c\nJOIN Orders o ON o.Id = (SELECT Id FROM Orders WHERE CustomerId = c.Id ORDER BY CreatedAt DESC, Id DESC LIMIT 1)\nORDER BY c.Id;",
  ],
  "outer-apply": [
    joined,
    "Return the smallest order ID per customer, including customers without orders.",
    "1 | 1\n2 | 3\n3 | NULL",
    "SELECT c.Id, (SELECT Id FROM Orders WHERE CustomerId = c.Id ORDER BY Id DESC LIMIT 1) AS OrderId\nFROM Customers c ORDER BY c.Id;",
  ],
  count: [orders, "Count all orders, including those without a shipment.", "3"],
  "count-big": [
    orders,
    "Count only shipped orders.",
    "2",
    "SELECT COUNT(*) FROM Orders;",
  ],
  sum: [
    "CREATE TABLE Orders(Amount INT); INSERT INTO Orders VALUES (5),(NULL),(7);",
    "Sum amounts greater than 5.",
    "7",
  ],
  avg: [
    "CREATE TABLE Results(Score INT); INSERT INTO Results VALUES (1),(2);",
    "Average only scores greater than 1.",
    "2",
  ],
  min: [orders, "Find the earliest order date for customer 2.", "2026-01-06"],
  max: [staff, "Find the highest salary under 90.", "70"],
  "group-by": [ledger, "Total only positive entries per account.", "4 | 15"],
  having: [orders, "Find customers with exactly one order.", "2"],
  case: ["", "Change the score to 79. Keep the threshold.", "Low"],
  "union-all": [
    "CREATE TABLE LiveOrders(Id INT); INSERT INTO LiveOrders VALUES (1),(2); CREATE TABLE ArchiveOrders(Id INT); INSERT INTO ArchiveOrders VALUES (2);",
    "Combine both lists without duplicates. Sort ascending.",
    "1\n2",
  ],
  intersect: [
    sets,
    "Intersect A with the IDs of B minus one. Sort ascending.",
    "1\n2",
  ],
  except: [sets, "Return IDs present only in B.", "3"],
  "row-number": [
    orders,
    "Number oldest first per customer. Return ID and row number in ID order.",
    "1 | 1\n2 | 2\n3 | 1",
  ],
  rank: [
    staff,
    "Rank salaries from lowest to highest. Display lowest first.",
    "70 | 1\n90 | 2\n90 | 2",
  ],
  "dense-rank": [
    staff,
    "Dense-rank salaries from lowest to highest. Display lowest first.",
    "70 | 1\n90 | 2\n90 | 2",
  ],
  lag: [
    ledger,
    "Return ID and previous amount, using zero for the first row. Sort by ID.",
    "1 | 0\n2 | 10\n3 | -3",
  ],
  lead: [
    "CREATE TABLE Logins(UserId INT, AtUtc INT); INSERT INTO Logins VALUES (1,1),(1,4);",
    "Return user ID and next day with -1 when absent. Sort by login day.",
    "1 | 4\n1 | -1",
  ],
  "running-sum": [
    ledger,
    "Return IDs and running totals in descending ID order, starting at ID 3.",
    "3 | 5\n2 | 2\n1 | 12",
  ],
  "moving-avg": [
    ledger,
    "Average the current and previous amount. Return only the average in ID order.",
    "10\n3.5\n1",
  ],
  cte: [
    orders,
    "Return customers with totals below 100, showing ID and total.",
    "1 | 80",
  ],
  "offset-fetch": [
    page,
    "Return page three with three IDs per page in ascending order.",
    "7\n8\n9",
    "SELECT Id FROM Orders ORDER BY Id LIMIT 10 OFFSET 10;",
  ],
  isnull: [
    "",
    "Use -1 as the replacement for NULL.",
    "-1",
    "SELECT IFNULL(CAST(NULL AS INT), 0);",
  ],
  coalesce: [
    "",
    "Make the second argument NULL so the last channel wins.",
    "phone",
  ],
  nullif: ["", "Change the divisor to 4 and keep the zero guard.", "25"],
  "try-convert": [
    "",
    "Try the positive digit string 42 instead of oops.",
    "42",
    "-- Simplified digit check for this sample only\nWITH input(v) AS (VALUES ('oops'))\nSELECT CASE WHEN v <> '' AND v NOT GLOB '*[^0-9]*' THEN CAST(v AS INT) END FROM input;",
  ],
  convert: [
    "",
    "Format the date as DD/MM/YYYY.",
    "04/03/2026",
    "SELECT strftime('%Y-%m-%d', '2026-03-04');",
  ],
  round: ["", "Round the same number to one decimal place.", "12.3"],
  dateadd: [
    "",
    "Subtract one day instead of adding seven.",
    "2025-12-31",
    "SELECT date('2026-01-01', '+7 days');",
  ],
  datediff: [
    "",
    "Reverse the dates and calculate the signed day difference.",
    "-2",
    "SELECT julianday('2026-01-03') - julianday('2026-01-01');",
  ],
  eomonth: [
    "",
    "Find the last day of February 2025.",
    "2025-02-28",
    "SELECT date('2024-02-10','start of month','+1 month','-1 day');",
  ],
  datefromparts: [
    "",
    "Build Christmas Day 2026 from three numbers.",
    "2026-12-25",
    "SELECT date(printf('%04d-%02d-%02d', 2026, 4, 5));",
  ],
  charindex: [
    "",
    "Find the position of the dot in abc@site.com.",
    "9",
    "SELECT instr('abc@site','@');",
  ],
  substring: [
    "",
    "Extract the last three letters starting at position 3.",
    "CDE",
  ],
  len: [
    "",
    "Measure the string including its two trailing spaces.",
    "5",
    "SELECT length(rtrim('abc  '));",
  ],
  "string-agg": [
    "CREATE TABLE Tags(Tag TEXT); INSERT INTO Tags VALUES ('b'),('a');",
    "Join tags in descending order with a slash.",
    "b/a",
    "SELECT group_concat(Tag, ',') FROM (SELECT Tag FROM Tags ORDER BY Tag);",
  ],
  "string-split": [
    "",
    "Split red,green,blue into three rows in that order.",
    "red\ngreen\nblue",
    "WITH RECURSIVE parts(value, rest) AS (\n  SELECT '', 'a,b' || ','\n  UNION ALL SELECT substr(rest,1,instr(rest,',')-1), substr(rest,instr(rest,',')+1) FROM parts WHERE rest <> ''\n) SELECT value FROM parts WHERE value <> '';",
  ],
  concat: [
    "",
    "Replace NULL with a prefix of A.",
    "ID-A7",
    "SELECT 'ID-' || COALESCE(NULL,'') || 7;",
  ],
  trim: [
    "",
    "Trim dots from both ends of ...ABC... and return the length.",
    "3",
  ],
};
export function practice(card: Lesson): Practice {
  const source = card.before + card.answer + card.after;
  const id = card.id.slice(card.id.indexOf("-") + 1);
  if (card.id.startsWith("cs-")) {
    const [print, task, target] = csharp[id];
    return {
      code: csExample(id, source, print),
      setup: "",
      task,
      target,
      adapted: false,
    };
  }
  const [setup, task, target, query] = sql[id];
  return { code: query ?? source, setup, task, target, adapted: !!query };
}
