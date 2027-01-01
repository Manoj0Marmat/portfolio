// Words used across Code Katta, in English, Marathi and Hindi. Everyday words
// where they exist; where people simply say the English word, it is written
// in Devanagari rather than replaced by a coined Sanskrit term.
import type { Terms } from "./types.ts";

export type GlossaryEntry = Terms & { note: string };

export const GLOSSARY: GlossaryEntry[] = [
  { en: "Key", mr: "किल्ली", mrRoman: "killi", hi: "कुंजी", hiRoman: "kunji", note: "What you look a value up by: the token number at the chappal stand." },
  { en: "Value", mr: "मूल्य", mrRoman: "mulya", hi: "मान", hiRoman: "maan", note: "What is stored against a key: the chappals themselves." },
  { en: "Hash code", mr: "हॅश कोड", mrRoman: "hash code", hi: "हैश कोड", hiRoman: "hash code", note: "A number computed from a key; it picks the bucket." },
  { en: "Bucket", mr: "कप्पा", mrRoman: "kappa", hi: "खाना", hiRoman: "khaana", note: "One rack of the stand; keys with the same hash remainder share it." },
  { en: "Collision", mr: "टक्कर", mrRoman: "takkar", hi: "टक्कर", hiRoman: "takkar", note: "Two keys landing in the same bucket." },
  { en: "Chain", mr: "साखळी", mrRoman: "sakhli", hi: "श्रृंखला", hiRoman: "shrinkhala", note: "The slots in one bucket, each pointing to the next." },
  { en: "Capacity", mr: "क्षमता", mrRoman: "kshamata", hi: "क्षमता", hiRoman: "kshamata", note: "How many items fit before the collection must grow." },
  { en: "Resize", mr: "आकार बदलणे", mrRoman: "aakar badalne", hi: "आकार बदलना", hiRoman: "aakaar badalna", note: "Building bigger storage and moving everything across." },
  { en: "Queue", mr: "रांग", mrRoman: "raang", hi: "कतार", hiRoman: "qataar", note: "First in, first out: the ST stand ticket line." },
  { en: "Stack", mr: "चळत", mrRoman: "chalat", hi: "गड्डी", hiRoman: "gaddi", note: "Last in, first out: a stack of chapatis." },
  { en: "List", mr: "यादी", mrRoman: "yaadi", hi: "सूची", hiRoman: "soochi", note: "Items in order, reachable by position." },
  { en: "Set", mr: "संच", mrRoman: "sanch", hi: "समुच्चय", hiRoman: "samuchchay", note: "Items with no duplicates." },
  { en: "Sort", mr: "क्रमवारी", mrRoman: "kramvari", hi: "क्रमबद्ध करना", hiRoman: "kramabaddh karna", note: "Putting items in order, like kids lined up by height." },
  { en: "Search", mr: "शोध", mrRoman: "shodh", hi: "खोज", hiRoman: "khoj", note: "Finding an item." },
  { en: "Table", mr: "तक्ता", mrRoman: "takta", hi: "तालिका", hiRoman: "taalika", note: "Rows and columns, like a ledger register." },
  { en: "Row", mr: "ओळ", mrRoman: "ol", hi: "पंक्ति", hiRoman: "pankti", note: "One record: one line of the register." },
  { en: "Column", mr: "स्तंभ", mrRoman: "stambh", hi: "स्तंभ", hiRoman: "stambh", note: "One field across every row." },
  { en: "Join", mr: "जोडणी", mrRoman: "jodni", hi: "जोड़", hiRoman: "jod", note: "Matching rows of two tables on a shared key." },
  { en: "Filter", mr: "गाळणी", mrRoman: "gaalni", hi: "छलनी", hiRoman: "chhalni", note: "Keeping only the rows that pass, like a chai strainer." },
  { en: "Index", mr: "अनुक्रमणिका", mrRoman: "anukramanika", hi: "अनुक्रमणिका", hiRoman: "anukramanika", note: "A sorted shortcut to rows, like a book's index or a PIN code." },
  { en: "NULL (unknown)", mr: "अज्ञात", mrRoman: "adnyat", hi: "अज्ञात", hiRoman: "agyaat", note: "A missing or unknown value; not zero and not empty." },
  { en: "Query", mr: "चौकशी", mrRoman: "chaukashi", hi: "पूछताछ", hiRoman: "poochhtaachh", note: "A question you ask the database." },
  { en: "Transaction", mr: "व्यवहार", mrRoman: "vyavahaar", hi: "लेन-देन", hiRoman: "len-den", note: "Work that happens completely or not at all, like a UPI payment." },
  { en: "Deadlock", mr: "कोंडी", mrRoman: "kondi", hi: "गतिरोध", hiRoman: "gatirodh", note: "Two parties each waiting for the other, like carts on a one-lane bridge." },
];
