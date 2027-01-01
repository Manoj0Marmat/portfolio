import type { Topic } from "../../types.ts";

const dictionary = {
  track: "csharp",
  slug: "dictionary",
  title: "Dictionary<TKey, TValue>",
  short: "Dictionary",
  apiType: "System.Collections.Generic.Dictionary`2",
  oneLiner:
    "Hand over a key, get its value back in one step, whether it holds ten pairs or ten million.",
  terms: {
    en: "Dictionary (key → value)",
    mr: "शब्दकोश (किल्ली → मूल्य)",
    mrRoman: "shabdakosh (killi → mulya)",
    hi: "शब्दकोश (कुंजी → मान)",
    hiRoman: "shabdkosh (kunji → maan)",
  },
  tier: 3,
  bigO: [
    { op: "Find, add or remove by key", cost: "O(1)", note: "average; O(n) if every key collides" },
    { op: "Find by value", cost: "O(n)", note: "values have no bucket" },
    { op: "Count", cost: "O(1)", note: "a stored field" },
    { op: "Resize when full", cost: "O(n)", note: "rare, so Add is O(1) amortized" },
  ],
  scene: {
    id: "chappal-stand",
    name: "The temple chappal stand",
    intro:
      "At a busy temple you hand your chappals to the attendant and get a numbered token. When you come back he doesn't search the whole stand: the token number tells him which rack to walk to. The token is the key, your chappals are the value, and the racks are buckets.",
  },
  rules: [
    "Every key is unique. Add throws on a duplicate, the indexer overwrites, TryAdd says no.",
    "Finding by key is O(1) on average: the key's hash code picks the rack directly.",
    "Finding by value is O(n): values have no rack number, so every slot is checked.",
    "Order is not guaranteed. foreach walks slots, and after a Remove new pairs reuse old slots.",
    "A key must not change while it is stored: a new hash code points to the wrong rack.",
  ],
  story: {
    title: "Turn the key into an address",
    people: "Hans Peter Luhn (IBM) and Arnold Dumey",
    year: "1953 · 1956",
    place: "IBM, New York · Computers and Automation",
    problem:
      "Early computers found a record by reading through storage in order. For a large file that meant reading record after record. Luhn, working on information retrieval at IBM, wanted to jump straight to where a record lived.",
    aha:
      "In a January 1953 internal IBM memo, Luhn proposed turning the key itself into an address: cut it into pieces, combine them into a number, and use that number to pick a bucket, chaining records that land in the same bucket. In December 1956 Arnold Dumey published the idea openly and suggested dividing by a prime and using the remainder as the address.",
    today:
      ".NET still does exactly this. The bucket is hashCode % buckets.Length, and the bucket array is always a prime size (3, 7, 17, 37, 89 …) because dividing by a prime spreads keys more evenly. Keys that collide are chained, like Luhn's buckets.",
    parallel: {
      title: "A dictionary in Maharashtra's own history",
      text:
        "Molesworth's Marathi–English dictionary was first published in Bombay in 1831, compiled with Thomas and George Candy and Marathi-speaking pandits. Like every printed dictionary it is sorted, so you find a word by halving the pages, which is binary search. A hash table skips even that: the key says where to look.",
      sources: [
        { label: "James Thomas Molesworth (Wikipedia)", url: "https://en.wikipedia.org/wiki/James_Thomas_Molesworth" },
        { label: "A dictionary, Murathee & English (HathiTrust)", url: "https://catalog.hathitrust.org/Record/011680041" },
      ],
    },
    sources: [
      {
        label: "Knuth, The Art of Computer Programming vol. 3, history of hashing",
        url: "https://www.gwern.net/doc/cs/algorithm/information/compression/1998-knuth-taocp-v3-sortingandsearching-hashinghistory.pdf",
      },
      { label: "Arnold Dumey (Wikipedia)", url: "https://en.wikipedia.org/wiki/Arnold_Dumey" },
      { label: "Hash table: history (Wikipedia)", url: "https://en.wikipedia.org/wiki/Hash_table#History" },
      {
        label: "Dictionary.cs in dotnet/runtime",
        url: "https://github.com/dotnet/runtime/blob/main/src/libraries/System.Private.CoreLib/src/System/Collections/Generic/Dictionary.cs",
      },
    ],
  },
  groups: [
    {
      name: "Create",
      members: [
        {
          id: "constructors",
          name: "new Dictionary<TKey, TValue>(…)",
          api: [".ctor"],
          kind: "ctor",
          does: "Creates an empty dictionary, optionally with a starting capacity, a key comparer, or pairs copied from another dictionary or sequence.",
          cost: "O(1) empty · O(n) when copying pairs",
          tier: 3,
          since: ".NET Framework 2.0 · sequence overloads .NET Core 2.0",
          example: {
            lang: "cs",
            code: `var stand = new Dictionary<int, string>(capacity: 100);
var names = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase) { ["Ram"] = 1 };
Console.WriteLine(stand.Capacity);
Console.WriteLine(names.ContainsKey("RAM"));`,
            output: "107\nTrue",
          },
          demo: "ctor",
          gotcha: "A capacity rounds up to the next prime in .NET's table: ask for 100, get 107.",
        },
        {
          id: "todictionary",
          name: "ToDictionary",
          from: "Enumerable.ToDictionary",
          kind: "extension",
          does: "Builds a Dictionary from any sequence, with a key selector and an optional value selector.",
          cost: "O(n)",
          tier: 3,
          since: ".NET Framework 3.5 · tuple and KeyValuePair overloads .NET 8",
          example: {
            lang: "cs",
            code: `string[] tokens = ["21:Kolhapuri", "47:Sandals"];
var stand = tokens.Select(t => t.Split(':'))
                  .ToDictionary(p => int.Parse(p[0]), p => p[1]);
Console.WriteLine(stand[47]);`,
            output: "Sandals",
          },
          gotcha: "A repeated key throws ArgumentException, exactly like Add. When keys repeat, use GroupBy or ToLookup.",
        },
      ],
    },
    {
      name: "Add & update",
      members: [
        {
          id: "add",
          name: "Add",
          kind: "method",
          does: "Stores a new pair. Throws ArgumentException if the key is already there.",
          cost: "O(1) average · O(n) on the Add that triggers a resize",
          tier: 3,
          since: ".NET Framework 2.0",
          example: {
            lang: "cs",
            code: `var stand = new Dictionary<int, string>();
stand.Add(21, "Kolhapuri");
try { stand.Add(21, "Shoes"); }
catch (ArgumentException e) { Console.WriteLine(e.GetType().Name); }`,
            output: "ArgumentException",
          },
          demo: "add",
          gotcha: "The message reads “An item with the same key has already been added. Key: 21”. Use Add when a duplicate would be a bug you want to hear about, and TryAdd when it is expected.",
          patterns: ["resize-growth"],
        },
        {
          id: "indexer",
          name: "this[key]",
          api: ["Item"],
          kind: "indexer",
          does: "Reading returns the value or throws KeyNotFoundException. Writing adds the pair or overwrites it, and never throws.",
          cost: "O(1) average",
          tier: 3,
          since: ".NET Framework 2.0",
          example: {
            lang: "cs",
            code: `var stand = new Dictionary<int, string>();
stand[47] = "Sandals";   // adds
stand[47] = "Mojari";    // overwrites
Console.WriteLine(stand[47]);
try { Console.WriteLine(stand[99]); }
catch (KeyNotFoundException e) { Console.WriteLine(e.GetType().Name); }`,
            output: "Mojari\nKeyNotFoundException",
          },
          demo: "indexer",
          gotcha: "The setter overwrites silently. If overwriting would hide a bug, use Add or TryAdd.",
        },
        {
          id: "tryadd",
          name: "TryAdd",
          kind: "method",
          does: "Adds the pair only if the key is new. Returns false instead of throwing.",
          cost: "O(1) average",
          tier: 3,
          since: ".NET Core 2.0",
          example: {
            lang: "cs",
            code: `var firstSeen = new Dictionary<char, int>();
string word = "banana";
for (int i = 0; i < word.Length; i++) firstSeen.TryAdd(word[i], i);
Console.WriteLine(string.Join(" ", firstSeen));`,
            output: "[b, 0] [a, 1] [n, 2]",
          },
          demo: "tryadd",
          lesson: "cs-dictionary-tryadd",
        },
      ],
    },
    {
      name: "Read",
      members: [
        {
          id: "trygetvalue",
          name: "TryGetValue",
          kind: "method",
          does: "Looks the key up once and hands the value back through an out parameter. Returns false, and the default value, when the key is missing.",
          cost: "O(1) average",
          tier: 3,
          since: ".NET Framework 2.0",
          example: {
            lang: "cs",
            code: `var stock = new Dictionary<string, int> { ["Kolhapuri"] = 4 };
if (stock.TryGetValue("Kolhapuri", out int pairs)) Console.WriteLine(pairs);
Console.WriteLine(stock.TryGetValue("Mojari", out pairs) + " " + pairs);`,
            output: "4\nFalse 0",
          },
          demo: "trygetvalue",
          patterns: ["double-lookup"],
          lesson: "cs-dictionary-trygetvalue",
        },
        {
          id: "containskey",
          name: "ContainsKey",
          kind: "method",
          does: "Answers whether a key is present.",
          cost: "O(1) average",
          tier: 3,
          since: ".NET Framework 2.0",
          example: {
            lang: "cs",
            code: `var seen = new Dictionary<int, int> { [7] = 0 };
Console.WriteLine(seen.ContainsKey(7));
Console.WriteLine(seen.ContainsKey(8));`,
            output: "True\nFalse",
          },
          demo: "containskey",
          gotcha: "ContainsKey followed by dict[key] walks the chain twice. TryGetValue does it once.",
          patterns: ["double-lookup"],
        },
        {
          id: "containsvalue",
          name: "ContainsValue",
          kind: "method",
          does: "Answers whether any pair holds the value, by checking every slot.",
          cost: "O(n)",
          tier: 2,
          since: ".NET Framework 2.0",
          example: {
            lang: "cs",
            code: `var stand = new Dictionary<int, string> { [21] = "Kolhapuri", [47] = "Sandals" };
Console.WriteLine(stand.ContainsValue("Sandals"));`,
            output: "True",
          },
          demo: "containsvalue",
          gotcha: "If you search by value often, keep a second dictionary that maps value → key.",
          patterns: ["value-scan"],
        },
        {
          id: "getvalueordefault",
          name: "GetValueOrDefault",
          from: "CollectionExtensions.GetValueOrDefault",
          kind: "extension",
          does: "Returns the value, or the default (or a fallback you pass) when the key is missing. Never adds the key.",
          cost: "O(1) average",
          tier: 3,
          since: ".NET Core 2.0",
          example: {
            lang: "cs",
            code: `var freq = new Dictionary<char, int>();
foreach (char c in "hello") freq[c] = freq.GetValueOrDefault(c) + 1;
Console.WriteLine(freq['l']);
Console.WriteLine(freq.GetValueOrDefault('z', -1));`,
            output: "2\n-1",
          },
          demo: "getvalueordefault",
          lesson: "cs-getvalueordefault",
          patterns: ["double-lookup"],
        },
        {
          id: "count",
          name: "Count",
          kind: "property",
          does: "The number of pairs stored. It is a field, not a loop.",
          cost: "O(1)",
          tier: 3,
          since: ".NET Framework 2.0",
          example: {
            lang: "cs",
            code: `var stand = new Dictionary<int, string> { [21] = "Kolhapuri", [47] = "Sandals" };
stand.Remove(21);
Console.WriteLine(stand.Count);`,
            output: "1",
          },
          demo: "count",
        },
        {
          id: "keys",
          name: "Keys",
          kind: "property",
          does: "A live view of every key, in the same order foreach uses.",
          cost: "O(1) to get · O(n) to walk",
          tier: 2,
          since: ".NET Framework 2.0",
          example: {
            lang: "cs",
            code: `var stand = new Dictionary<int, string> { [21] = "Kolhapuri", [47] = "Sandals" };
var keys = stand.Keys;
stand[8] = "Shoes";
Console.WriteLine(string.Join(", ", keys));`,
            output: "21, 47, 8",
          },
          gotcha: "It's a view, not a copy: it shows later changes. To loop and add at the same time, copy first with ToList().",
        },
        {
          id: "values",
          name: "Values",
          kind: "property",
          does: "A live view of every value, in slot order.",
          cost: "O(1) to get · O(n) to walk",
          tier: 2,
          since: ".NET Framework 2.0",
          example: {
            lang: "cs",
            code: `var stock = new Dictionary<string, int> { ["Kolhapuri"] = 4, ["Mojari"] = 2 };
Console.WriteLine(stock.Values.Sum());`,
            output: "6",
          },
          patterns: ["value-scan"],
        },
        {
          id: "comparer",
          name: "Comparer",
          kind: "property",
          does: "The rule that decides when two keys are equal and what their hash code is. Set it through the constructor.",
          cost: "O(1)",
          tier: 2,
          since: ".NET Framework 2.0",
          example: {
            lang: "cs",
            code: `var names = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
names["Manoj"] = 1;
Console.WriteLine(names.ContainsKey("MANOJ"));
Console.WriteLine(names.Comparer.Equals("nashik", "NASHIK"));`,
            output: "True\nTrue",
          },
          gotcha: "Case-insensitive keys need the comparer, not ToLower() on every call.",
        },
      ],
    },
    {
      name: "Remove",
      members: [
        {
          id: "remove",
          name: "Remove",
          kind: "method",
          does: "Deletes a key and returns whether it was there. The overload with out also hands back the removed value.",
          cost: "O(1) average",
          tier: 3,
          since: ".NET Framework 2.0 · out overload .NET Core 2.0",
          example: {
            lang: "cs",
            code: `var stand = new Dictionary<int, string> { [21] = "Kolhapuri", [47] = "Sandals" };
Console.WriteLine(stand.Remove(21));
Console.WriteLine(stand.Remove(47, out var pair) + " " + pair);
Console.WriteLine(stand.Remove(99));`,
            output: "True\nTrue Sandals\nFalse",
          },
          demo: "remove",
          gotcha: "Since .NET Core 3.0, Remove and Clear are allowed inside a foreach over the same dictionary. Adding a new key there still throws.",
          patterns: ["enumerate-while-modify"],
        },
        {
          id: "clear",
          name: "Clear",
          kind: "method",
          does: "Removes every pair but keeps the allocated capacity.",
          cost: "O(capacity)",
          tier: 2,
          since: ".NET Framework 2.0",
          example: {
            lang: "cs",
            code: `var stand = new Dictionary<int, string>(100) { [1] = "a" };
stand.Clear();
Console.WriteLine(stand.Count + " " + stand.Capacity);`,
            output: "0 107",
          },
          demo: "clear",
          gotcha: "Call TrimExcess() afterwards if you want the memory back.",
        },
      ],
    },
    {
      name: "Size & capacity",
      members: [
        {
          id: "capacity",
          name: "Capacity",
          kind: "property",
          does: "How many pairs fit before the next resize: the length of the slot array.",
          cost: "O(1)",
          tier: 1,
          since: ".NET 9",
          example: {
            lang: "cs",
            code: `var stand = new Dictionary<int, string>();
stand.Add(1, "a");
Console.WriteLine(stand.Capacity);
for (int i = 2; i <= 4; i++) stand.Add(i, "x");
Console.WriteLine(stand.Capacity);`,
            output: "3\n7",
          },
          demo: "capacity",
        },
        {
          id: "ensurecapacity",
          name: "EnsureCapacity",
          kind: "method",
          does: "Grows storage up front so the next adds never pay for a resize. Returns the capacity it ends up with.",
          cost: "O(n) once",
          tier: 2,
          since: ".NET Core 2.1",
          example: {
            lang: "cs",
            code: `var stand = new Dictionary<int, string>();
Console.WriteLine(stand.EnsureCapacity(1000));`,
            output: "1103",
          },
          demo: "ensurecapacity",
          gotcha: "Call it before a known burst, like loading 10,000 rows, the way extra racks go up before a festival crowd.",
          patterns: ["resize-growth"],
        },
        {
          id: "trimexcess",
          name: "TrimExcess",
          kind: "method",
          does: "Shrinks storage to fit the current pairs, or a capacity you pass, and drops freed slots.",
          cost: "O(n)",
          tier: 1,
          since: ".NET Core 2.1",
          example: {
            lang: "cs",
            code: `var stand = new Dictionary<int, string>(1000) { [1] = "a", [2] = "b" };
stand.TrimExcess();
Console.WriteLine(stand.Capacity);`,
            output: "3",
          },
          demo: "trimexcess",
        },
      ],
    },
    {
      name: "Iterate",
      members: [
        {
          id: "foreach",
          name: "foreach · GetEnumerator",
          api: ["GetEnumerator"],
          kind: "method",
          does: "Walks every pair as a KeyValuePair<TKey, TValue>, in slot order.",
          cost: "O(n)",
          tier: 3,
          since: ".NET Framework 2.0",
          example: {
            lang: "cs",
            code: `var stand = new Dictionary<int, string> { [21] = "Kolhapuri", [47] = "Sandals", [8] = "Shoes" };
stand.Remove(21);
stand.Add(19, "Slippers");
foreach (var (token, pair) in stand) Console.WriteLine($"{token} → {pair}");`,
            output: "19 → Slippers\n47 → Sandals\n8 → Shoes",
          },
          demo: "enumerate",
          gotcha: "After a Remove, new pairs fill old slots, so order is not arrival order. Sort explicitly, or use SortedDictionary or OrderedDictionary when order matters.",
          patterns: ["enumerate-while-modify"],
        },
      ],
    },
    {
      name: "Advanced",
      members: [
        {
          id: "alternate-lookup",
          name: "GetAlternateLookup · TryGetAlternateLookup",
          api: ["GetAlternateLookup", "TryGetAlternateLookup"],
          kind: "method",
          does: "A view that looks keys up by another type, such as ReadOnlySpan<char> for string keys, so you can search without allocating a string.",
          cost: "O(1) average",
          tier: 1,
          since: ".NET 9",
          example: {
            lang: "cs",
            code: `var stock = new Dictionary<string, int> { ["Kolhapuri"] = 4 };
var bySpan = stock.GetAlternateLookup<ReadOnlySpan<char>>();
ReadOnlySpan<char> line = "Kolhapuri:4".AsSpan(0, 9);
Console.WriteLine(bySpan[line]);`,
            output: "4",
          },
          gotcha: "GetAlternateLookup throws if the comparer can't compare the other type; TryGetAlternateLookup returns false instead.",
        },
        {
          id: "value-ref",
          name: "CollectionsMarshal.GetValueRefOrAddDefault",
          from: "CollectionsMarshal.GetValueRefOrAddDefault",
          kind: "method",
          does: "Returns a reference to the value's slot, adding a default first if the key is missing, so a counter updates with a single lookup. GetValueRefOrNullRef is the read-only sibling.",
          cost: "O(1) average",
          tier: 1,
          since: ".NET 6",
          example: {
            lang: "cs",
            code: `var freq = new Dictionary<string, int>();
foreach (var w in "to be or not to be".Split(' '))
    CollectionsMarshal.GetValueRefOrAddDefault(freq, w, out _)++;
Console.WriteLine(freq["to"] + " " + freq["be"]);`,
            output: "2 2",
          },
          gotcha: "Don't add or remove other keys while holding the ref: a resize moves the slots and the ref goes stale.",
          patterns: ["double-lookup"],
        },
        {
          id: "asreadonly",
          name: "AsReadOnly",
          from: "CollectionExtensions.AsReadOnly",
          kind: "extension",
          does: "Wraps the dictionary in a read-only view for callers that must not change it.",
          cost: "O(1)",
          tier: 1,
          since: ".NET 7",
          example: {
            lang: "cs",
            code: `var stand = new Dictionary<int, string> { [21] = "Kolhapuri" };
IReadOnlyDictionary<int, string> view = stand.AsReadOnly();
stand[47] = "Sandals";
Console.WriteLine(view.Count);`,
            output: "2",
          },
          gotcha: "A view, not a snapshot. For a frozen copy that is fastest to read, use ToFrozenDictionary().",
        },
        {
          id: "serialization-hooks",
          name: "GetObjectData · OnDeserialization",
          api: ["GetObjectData", "OnDeserialization"],
          kind: "method",
          does: "Hooks for the old BinaryFormatter serializer. You never call them yourself, and GetObjectData is obsolete (SYSLIB0051).",
          cost: "—",
          tier: 1,
          since: ".NET Framework 2.0 · obsolete since .NET 8",
          gotcha: "Serialize with System.Text.Json instead: JsonSerializer.Serialize(stand).",
        },
      ],
    },
  ],
  interview: {
    signals: [
      {
        phrase: "“How many times does each … appear?”",
        match: ["how many times", "frequency", "frequencies", "occurrences", "count each", "most frequent", "most common"],
        think: "A Dictionary<T, int> frequency map",
        why: "One pass with an O(1) update per item, instead of rescanning the list for every item.",
        member: "getvalueordefault",
      },
      {
        phrase: "“Find two numbers that add up to a target”",
        match: ["two sum", "add up to", "adds up to", "sum to target", "sums to", "pair with sum", "target sum", "complement"],
        think: "A Dictionary<value, index> of what you've already seen",
        why: "For each x, ask whether target − x was seen: O(n) instead of O(n²) nested loops.",
        member: "trygetvalue",
      },
      {
        phrase: "“Group the items that share …”",
        match: ["group", "anagram", "anagrams", "categorize", "categorise", "same key", "bucket by"],
        think: "A Dictionary<key, List<T>>",
        why: "The shared property becomes the key; each list collects the members.",
        member: "trygetvalue",
      },
      {
        phrase: "“First unique / first non-repeating”",
        match: ["first unique", "non-repeating", "non repeating", "first non-repeating", "appears once", "only once"],
        think: "A frequency Dictionary, then a second pass in original order",
        why: "Counting first and checking order second keeps both passes O(n).",
      },
      {
        phrase: "“Look up by id / map each … to …”",
        match: ["look up", "lookup", "by id", "map each", "mapping", "translate each"],
        think: "A Dictionary<id, item>",
        why: "Turns repeated O(n) searches through a list into O(1) lookups.",
        member: "indexer",
      },
      {
        phrase: "“Avoid recomputing / cache results”",
        match: ["cache", "memo", "memoize", "memoise", "already computed", "overlapping subproblems"],
        think: "A Dictionary<input, result>",
        why: "Each distinct input is computed once; every later call is an O(1) hit.",
        member: "trygetvalue",
      },
      {
        phrase: "“Longest substring without repeating characters”",
        match: ["without repeating", "last seen", "last index", "most recent position"],
        think: "A Dictionary<char, lastIndex> with a sliding window",
        why: "Jump the window start past the previous occurrence in O(1).",
      },
      {
        phrase: "“Count subarrays whose sum equals k”",
        match: ["subarray sum", "sum equals k", "sum equal to k", "prefix sum", "continuous subarray"],
        think: "A Dictionary<prefixSum, count>",
        why: "Counts earlier prefixes with sum − k in O(1), so the whole scan is O(n).",
      },
    ],
    problems: [
      { name: "Two Sum", idea: "One pass: TryGetValue(target − x) in a value → index map; if missing, store x." },
      { name: "Group Anagrams", idea: "Key = the word's letters sorted (or a 26-letter count); value = the list of words." },
      { name: "First Unique Character", idea: "Count letters with GetValueOrDefault, then scan again for the first count of 1." },
      { name: "Subarray Sum Equals K", idea: "Running sum s; add counts[s − k] to the answer; start with counts[0] = 1." },
      { name: "Longest Substring Without Repeating", idea: "Map char → last index; move the window start to max(start, last + 1)." },
      { name: "LRU Cache", idea: "Dictionary<key, LinkedListNode> for O(1) find, plus a LinkedList for O(1) move-to-front and evict." },
    ],
    followUps: [
      {
        q: "What happens when two keys land in the same bucket?",
        a: "They're chained: each slot stores the index of the next slot in its bucket, so a lookup walks that short chain. With a good hash code the chains stay about one slot long.",
      },
      {
        q: "Why is lookup O(1) only on average?",
        a: "If every key collides, because of a bad GetHashCode or keys chosen by an attacker, all pairs share one chain and lookup becomes O(n). .NET randomizes string hash codes per process to make that attack hard.",
      },
      {
        q: "Is Dictionary thread-safe?",
        a: "Many threads may read at once. Any write while others read or write can corrupt it. Use ConcurrentDictionary or a lock.",
      },
      {
        q: "What must a custom key type provide?",
        a: "Equals and GetHashCode that agree (equal keys give equal hash codes) and don't change while the key is stored. A record, or a readonly struct implementing IEquatable<T>, gives you both.",
      },
      {
        q: "Dictionary or SortedDictionary?",
        a: "Dictionary is O(1) on average with no order. SortedDictionary is a red–black tree: O(log n), always iterating in key order.",
      },
    ],
  },
  perf: [
    {
      id: "double-lookup",
      name: "Double Lookup",
      symptom: "ContainsKey followed by the indexer, or the indexer read and written in one line.",
      bad: `if (stock.ContainsKey(item))
    stock[item] = stock[item] + 1;   // 3 hash lookups
else
    stock[item] = 1;`,
      good: `stock[item] = stock.GetValueOrDefault(item) + 1;              // 2 lookups
CollectionsMarshal.GetValueRefOrAddDefault(stock, item, out _)++;  // 1 lookup`,
      why: "Each call hashes the key and walks the chain again. TryGetValue and GetValueOrDefault fold the check and the read into one walk.",
      numbers: "Counting a million words: 3 hash computations per word, then 2, then 1.",
    },
    {
      id: "value-scan",
      name: "Value Scan (a hidden O(n))",
      symptom: "ContainsValue or Values.Contains inside a loop.",
      bad: `foreach (var name in incoming)
    if (byId.ContainsValue(name)) matches++;   // n × m`,
      good: `var byName = byId.ToDictionary(p => p.Value, p => p.Key);
foreach (var name in incoming)
    if (byName.ContainsKey(name)) matches++;   // n + m`,
      why: "Values have no buckets, so searching them is a full scan. Inside a loop that becomes quadratic: the Hidden Quadratic pattern.",
      numbers: "10,000 names against 10,000 pairs: up to 100,000,000 comparisons, versus 20,000 operations.",
    },
    {
      id: "resize-growth",
      name: "Growing by Resize",
      symptom: "Loading a known, large number of items into a dictionary created empty.",
      bad: `var byId = new Dictionary<int, Row>();          // 3 → 7 → 17 → 37 → …
foreach (var r in rows) byId.Add(r.Id, r);`,
      good: `var byId = new Dictionary<int, Row>(rows.Count); // one allocation
foreach (var r in rows) byId.Add(r.Id, r);`,
      why: "Every resize allocates new arrays and re-buckets every pair stored so far.",
      numbers: "Filling 100,000 pairs from empty: 14 resizes that re-bucket 145,402 pairs in total. With the capacity given up front: 0.",
    },
    {
      id: "mutable-key",
      name: "Mutable Key",
      symptom: "A key object changes after it was added, and lookups start failing.",
      bad: `var seat = new Seat { Row = 1 };     // class whose hash uses Row
var booked = new Dictionary<Seat, string> { [seat] = "Manoj" };
seat.Row = 2;
booked.ContainsKey(seat);             // false: wrong rack`,
      good: `record Seat(int Row);                 // immutable, equality built in
var booked = new Dictionary<Seat, string> { [new Seat(1)] = "Manoj" };
booked.ContainsKey(new Seat(1));      // true`,
      why: "The pair still sits in the rack picked by the old hash code; the new hash code sends the lookup to another rack.",
    },
    {
      id: "enumerate-while-modify",
      name: "Enumerate-While-Modify",
      symptom: "InvalidOperationException: Collection was modified; enumeration operation may not execute.",
      bad: `foreach (var (id, name) in users)
    if (name == "old") users[id + 1000] = name;   // adding during foreach`,
      good: `var moves = users.Where(p => p.Value == "old").ToList();
foreach (var (id, name) in moves) users[id + 1000] = name;`,
      why: "Adding bumps the version number the enumerator checks. Since .NET Core 3.0 Remove and Clear don't, so removing inside foreach is allowed.",
    },
    {
      id: "unbounded-cache",
      name: "Unbounded Cache",
      symptom: "A static Dictionary used as a cache that only ever grows.",
      bad: `static readonly Dictionary<string, Report> cache = new();
Report Get(string key) => cache.TryGetValue(key, out var r) ? r : cache[key] = Build(key);`,
      good: `// Evict: cap the size, or use MemoryCache with SizeLimit and expiration.
static readonly MemoryCache cache = new(new MemoryCacheOptions { SizeLimit = 1_000 });`,
      why: "Every entry stays reachable, so the garbage collector can never reclaim it. It is a memory leak with a friendly name.",
    },
  ],
  compare: {
    caption: "Which key → value collection?",
    columns: ["Type", "Lookup", "Order", "Threads", "Best when"],
    rows: [
      ["Dictionary<TKey, TValue>", "O(1) avg", "None (slot order)", "Readers only", "General key → value lookup"],
      ["SortedDictionary<TKey, TValue>", "O(log n)", "By key (red–black tree)", "No", "You iterate in key order and insert often"],
      ["SortedList<TKey, TValue>", "O(log n) find · O(n) insert", "By key (two sorted arrays)", "No", "Mostly-read sorted data, least memory"],
      ["OrderedDictionary<TKey, TValue>", "O(1) avg", "Insertion order + index", "No", "Lookup and a stable order (.NET 9)"],
      ["ConcurrentDictionary<TKey, TValue>", "O(1) avg", "None", "Yes", "Many threads read and write"],
      ["FrozenDictionary<TKey, TValue>", "O(1), fastest reads", "None", "Yes (read-only)", "Built once, read millions of times (.NET 8)"],
      ["ImmutableDictionary<TKey, TValue>", "O(log n)", "None", "Yes (immutable)", "You need cheap modified copies"],
      ["Lookup<TKey, TElement>", "O(1) avg", "Group order", "Read-only", "One key → many values (ToLookup)"],
      ["Hashtable", "O(1) avg", "None", "One writer", "Never in new code: keys and values are boxed objects"],
    ],
  },
  findIt: [
    {
      title: "Peek at the real buckets",
      text: "Reflection shows the private arrays this page animates. The numbers are 1-based slot numbers; 0 means an empty rack.",
      lang: "cs",
      code: `var stand = new Dictionary<int, string> { [21] = "Kolhapuri", [47] = "Sandals", [8] = "Shoes" };
var f = typeof(Dictionary<int, string>).GetField("_buckets", BindingFlags.NonPublic | BindingFlags.Instance)!;
Console.WriteLine(string.Join(", ", (int[])f.GetValue(stand)!));`,
      output: "1, 0, 3",
    },
    {
      title: "Read the source",
      text: "Dictionary.cs is long but readable. Search for TryInsert, Resize and FindValue; the comments explain the 1-based buckets and the free list.",
      link: {
        label: "Dictionary.cs on GitHub",
        url: "https://github.com/dotnet/runtime/blob/main/src/libraries/System.Private.CoreLib/src/System/Collections/Generic/Dictionary.cs",
      },
    },
    {
      title: "Measure, don't guess",
      text: "Compare ContainsKey + indexer against TryGetValue over a million keys with BenchmarkDotNet. It reports mean time and allocations, so the difference is a number, not a feeling.",
      link: { label: "BenchmarkDotNet", url: "https://benchmarkdotnet.org/" },
    },
  ],
  takeaway: {
    justUse:
      "Use Dictionary whenever you need “given X, find Y” more than once. Prefer TryGetValue and GetValueOrDefault, pass a capacity when you know the size, and keep keys immutable.",
    cto: [
      "A Dictionary turns “search the whole list” into “walk to the right shelf”, so a lookup costs the same with ten items or ten million.",
      "It turns each key into a bucket number with a hash function, and stays fast by resizing to a bigger, prime-sized table as it fills.",
      "The costs are extra memory, no guaranteed order, and correctness that depends on keys never changing while stored.",
    ],
  },
  drills: [
    {
      id: "learn-cs-dict-recall-tryadd",
      kind: "recall",
      lang: "cs",
      prompt: "Add a pair only if the key is new, and get a bool back instead of an exception.",
      answer: "TryAdd",
      why: "TryAdd returns false when the key exists. Add throws; the indexer overwrites.",
      member: "tryadd",
      level: 0,
    },
    {
      id: "learn-cs-dict-recall-trygetvalue",
      kind: "recall",
      lang: "cs",
      prompt: "Read a value that might be missing, in a single lookup, with a bool that says whether it was found.",
      answer: "TryGetValue",
      why: "One chain walk; the value comes back through the out parameter.",
      member: "trygetvalue",
      level: 0,
    },
    {
      id: "learn-cs-dict-recall-getvalueordefault",
      kind: "recall",
      lang: "cs",
      prompt: "Read a count that may be missing and get 0 back, without adding the key.",
      answer: "GetValueOrDefault",
      why: "It returns default(TValue) (or your fallback) and leaves the dictionary unchanged.",
      member: "getvalueordefault",
      level: 0,
    },
    {
      id: "learn-cs-dict-recall-ensurecapacity",
      kind: "recall",
      lang: "cs",
      prompt: "You're about to add 50,000 pairs to an existing dictionary. Which method prevents the repeated resizes?",
      answer: "EnsureCapacity",
      why: "EnsureCapacity(50_000) grows the arrays once, so no Add pays for a resize.",
      member: "ensurecapacity",
      level: 1,
    },
    {
      id: "learn-cs-dict-recall-containsvalue",
      kind: "recall",
      lang: "cs",
      prompt: "Which method checks whether any pair holds a given value (and costs O(n))?",
      answer: "ContainsValue",
      why: "Values have no bucket, so ContainsValue scans every slot.",
      member: "containsvalue",
      level: 0,
    },
    {
      id: "learn-cs-dict-predict-order",
      kind: "predict",
      lang: "cs",
      prompt: "What does this print?",
      code: `var d = new Dictionary<int, string> { [1] = "a", [2] = "b", [3] = "c" };
d.Remove(1);
d[4] = "d";
Console.WriteLine(string.Join(",", d.Keys));`,
      answer: "4,2,3",
      options: ["2,3,4", "4,2,3", "1,2,3,4", "3,2,4"],
      why: "Remove(1) frees slot 0 and the next insert reuses it, so key 4 is enumerated first.",
      level: 1,
    },
    {
      id: "learn-cs-dict-predict-indexer",
      kind: "predict",
      lang: "cs",
      prompt: "What does this print?",
      code: `var d = new Dictionary<string, int>();
d["x"] = 1;
d["x"] = 2;
Console.WriteLine(d.Count + " " + d["x"]);`,
      answer: "1 2",
      options: ["2 2", "1 2", "1 1", "ArgumentException"],
      why: "The indexer's setter overwrites an existing key, so Count stays 1.",
      level: 0,
    },
    {
      id: "learn-cs-dict-predict-capacity",
      kind: "predict",
      lang: "cs",
      prompt: "What does this print?",
      code: `var d = new Dictionary<int, int>(10);
Console.WriteLine(d.Capacity);`,
      answer: "11",
      options: ["10", "11", "16", "17"],
      why: "The capacity rounds up to the next prime in .NET's table: GetPrime(10) = 11.",
      level: 2,
    },
    {
      id: "learn-cs-dict-tool-twosum",
      kind: "tool",
      prompt: "Find two numbers in an array that add up to a target, in a single pass.",
      answer: "Dictionary<int, int> (value → index)",
      options: ["Dictionary<int, int> (value → index)", "Two nested for loops", "Sort, then binary search each", "Stack<int>"],
      why: "For each x, TryGetValue(target − x) answers “have I seen its partner?” in O(1): O(n) overall.",
      level: 0,
    },
    {
      id: "learn-cs-dict-tool-anagrams",
      kind: "tool",
      prompt: "Group a list of words so anagrams end up together.",
      answer: "Dictionary<string, List<string>> keyed by sorted letters",
      options: ["Dictionary<string, List<string>> keyed by sorted letters", "HashSet<string>", "A sorted List<string>", "Queue<string>"],
      why: "Anagrams share the same sorted letters, so that string is the key and the list collects the group.",
      level: 1,
    },
    {
      id: "learn-cs-dict-tool-order",
      kind: "tool",
      prompt: "You need lookup by key and iteration in insertion order with index access.",
      answer: "OrderedDictionary<TKey, TValue>",
      options: ["Dictionary<TKey, TValue>", "OrderedDictionary<TKey, TValue>", "SortedDictionary<TKey, TValue>", "HashSet<T>"],
      why: "Dictionary makes no order promise; SortedDictionary orders by key. OrderedDictionary (.NET 9) keeps insertion order and adds index access.",
      level: 2,
    },
    {
      id: "learn-cs-dict-spot-double",
      kind: "spot",
      lang: "cs",
      prompt: "Which line makes this method hash the key a second time?",
      code: `int Stock(Dictionary<string, int> stock, string item)
{
    if (stock.ContainsKey(item))
        return stock[item];
    return 0;
}`,
      line: 3,
      pattern: "Double Lookup",
      why: "ContainsKey already found the slot; stock[item] finds it again. return stock.GetValueOrDefault(item); does both in one walk.",
      level: 1,
    },
    {
      id: "learn-cs-dict-spot-modify",
      kind: "spot",
      lang: "cs",
      prompt: "Which line makes the next loop step throw InvalidOperationException?",
      code: `foreach (var (id, name) in users)
{
    if (name.StartsWith("temp"))
        users.Remove(id);
    else
        users[id + 1000] = name;
}`,
      line: 5,
      pattern: "Enumerate-While-Modify",
      why: "Adding a new key changes the version the enumerator checks. Remove is allowed inside foreach since .NET Core 3.0.",
      level: 2,
    },
  ],
} satisfies Topic;

export default dictionary;
