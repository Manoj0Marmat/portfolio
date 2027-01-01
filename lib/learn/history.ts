// The people behind the tools, oldest first. Dates for ancient works are
// approximate and marked "c."; every entry cites where the claim comes from.
import type { Source } from "./types.ts";

export type HistoryEntry = {
  /** Sort key; negative for BCE. */
  year: number;
  when: string;
  who: string;
  what: string;
  /** Topic pages this idea leads to. */
  topics?: { track: "csharp" | "sql"; slug: string; label: string }[];
  india?: boolean;
  sources: Source[];
};

const wiki = (title: string, label = title.replaceAll("_", " ")) => ({
  label: `${label} (Wikipedia)`,
  url: `https://en.wikipedia.org/wiki/${title}`,
});

export const HISTORY: HistoryEntry[] = [
  {
    year: -400,
    when: "c. 4th century BCE",
    who: "Pāṇini",
    what: "The Aṣṭādhyāyī describes Sanskrit in about 4,000 precise rules that generate valid words. In 1967 Peter Ingerman suggested calling the notation used to define programming languages “Pāṇini–Backus form”.",
    india: true,
    sources: [wiki("P%C4%81%E1%B9%87ini", "Pāṇini"), wiki("Backus%E2%80%93Naur_form", "Backus–Naur form")],
  },
  {
    year: -250,
    when: "c. 3rd–2nd century BCE",
    who: "Pingala",
    what: "The Chandaḥśāstra lists every pattern of short (laghu) and long (guru) syllables in poetic metres, a binary-like enumeration with steps for turning a pattern into its position and back.",
    india: true,
    sources: [wiki("Pingala")],
  },
  {
    year: 628,
    when: "628 CE",
    who: "Brahmagupta",
    what: "The Brāhmasphuṭasiddhānta gives rules for arithmetic with zero as a number in its own right.",
    india: true,
    sources: [wiki("Brahmagupta")],
  },
  {
    year: 825,
    when: "c. 825 CE",
    who: "Muḥammad ibn Mūsā al-Khwārizmī",
    what: "His book on calculating with Hindu numerals carried the decimal place-value system west. The Latin form of his name, Algoritmi, became the word “algorithm”.",
    sources: [wiki("Algorithm#Etymology", "Algorithm: etymology")],
  },
  {
    year: 1831,
    when: "1831",
    who: "James Thomas Molesworth, with Thomas and George Candy",
    what: "A Dictionary, Murathee & English is published in Bombay, compiled with Marathi-speaking pandits. A sorted dictionary is searched by halving, the idea behind binary search.",
    india: true,
    topics: [{ track: "csharp", slug: "dictionary", label: "Dictionary" }],
    sources: [wiki("James_Thomas_Molesworth")],
  },
  {
    year: 1945,
    when: "1945",
    who: "John von Neumann",
    what: "Writes a merge sort for the EDVAC to show a stored-program computer can sort as well as it computes.",
    sources: [wiki("Merge_sort#History", "Merge sort: history")],
  },
  {
    year: 1953,
    when: "1953",
    who: "Hans Peter Luhn (IBM)",
    what: "An internal IBM memo proposes hashing: turn the key into a bucket number and chain the records that collide.",
    topics: [{ track: "csharp", slug: "dictionary", label: "Dictionary" }],
    sources: [
      {
        label: "Knuth, TAOCP vol. 3, history of hashing",
        url: "https://www.gwern.net/doc/cs/algorithm/information/compression/1998-knuth-taocp-v3-sortingandsearching-hashinghistory.pdf",
      },
    ],
  },
  {
    year: 1956,
    when: "1956",
    who: "Arnold Dumey",
    what: "Publishes the first open description of hashing and suggests dividing by a prime, the reason .NET's Dictionary uses prime-sized bucket arrays.",
    topics: [{ track: "csharp", slug: "dictionary", label: "Dictionary" }],
    sources: [wiki("Arnold_Dumey")],
  },
  {
    year: 1970,
    when: "1970",
    who: "Edgar F. Codd (IBM)",
    what: "“A Relational Model of Data for Large Shared Data Banks” proposes tables and set operations, including the join, so programs say what data they want instead of how to find it.",
    topics: [{ track: "sql", slug: "joins", label: "JOINs" }],
    sources: [wiki("Edgar_F._Codd"), { label: "Codd 1970, CACM", url: "https://dl.acm.org/doi/10.1145/362384.362685" }],
  },
  {
    year: 1972,
    when: "1972",
    who: "Rudolf Bayer and Edward McCreight (Boeing)",
    what: "Publish the B-tree: an index so wide and shallow that finding one row among millions takes a handful of page reads.",
    sources: [wiki("B-tree#Origin", "B-tree: origin")],
  },
  {
    year: 1972.6,
    when: "15 August 1972",
    who: "Shriram Bhikaji Velankar (India Post)",
    what: "India's six-digit PIN code starts: zone → sub-zone → sorting district → post office. It is a hierarchical index, like a B-tree: 4 → 42 → 422 → 422001 (Nashik).",
    india: true,
    sources: [wiki("Postal_Index_Number")],
  },
  {
    year: 1974,
    when: "1974",
    who: "Donald Chamberlin and Raymond Boyce (IBM)",
    what: "Design SEQUEL, an English-like query language for the relational model. A trademark clash later shortens it to SQL.",
    topics: [{ track: "sql", slug: "joins", label: "JOINs" }],
    sources: [wiki("SQL#History", "SQL: history")],
  },
  {
    year: 1979,
    when: "1979",
    who: "Patricia Selinger and colleagues (IBM System R)",
    what: "“Access Path Selection in a Relational Database Management System” introduces cost-based optimization: estimate each plan's cost, including nested-loop and merge joins, and pick the cheapest.",
    topics: [{ track: "sql", slug: "joins", label: "JOINs" }],
    sources: [wiki("IBM_System_R"), { label: "Selinger et al. 1979", url: "https://dl.acm.org/doi/10.1145/582095.582099" }],
  },
  {
    year: 1989,
    when: "1989",
    who: "Microsoft, Sybase and Ashton-Tate",
    what: "SQL Server 1.0 ships for OS/2.",
    sources: [wiki("History_of_Microsoft_SQL_Server")],
  },
  {
    year: 2002,
    when: "2002",
    who: "Anders Hejlsberg (Microsoft)",
    what: "C# 1.0 and the .NET Framework ship. Collections are untyped: ArrayList and Hashtable store everything as object.",
    sources: [wiki("C_Sharp_(programming_language)#History", "C#: history")],
  },
  {
    year: 2005,
    when: "2005",
    who: "Don Syme and Andrew Kennedy (Microsoft Research Cambridge)",
    what: "Generics built into the .NET runtime ship in .NET 2.0, bringing List<T> and Dictionary<TKey, TValue> without boxing.",
    topics: [{ track: "csharp", slug: "dictionary", label: "Dictionary" }],
    sources: [
      {
        label: "Design and Implementation of Generics for the .NET CLR (Kennedy & Syme, 2001)",
        url: "https://www.microsoft.com/en-us/research/publication/design-and-implementation-of-generics-for-the-net-common-language-runtime/",
      },
    ],
  },
  {
    year: 2007,
    when: "2007",
    who: "Anders Hejlsberg, Erik Meijer and team",
    what: "LINQ ships with C# 3.0: query operators for any sequence, drawn from functional programming.",
    sources: [wiki("Language_Integrated_Query")],
  },
];
