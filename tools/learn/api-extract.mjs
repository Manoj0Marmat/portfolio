// Lists every public member of the .NET types Code Katta teaches, by reflection
// inside the site's own .NET 10 runtime, and writes lib/learn/api/dotnet.json.
// That file is the source of truth for "every member": tests/learn-content
// fails if a ready topic leaves one out. Run from the repo root:
//   node --experimental-strip-types tools/learn/api-extract.mjs
import fs from "node:fs";
import { runExercise } from "../../tests/learn-runtime.mjs";

const TYPES = [
  "System.Collections.Generic.Dictionary<,>",
  "System.Collections.Generic.List<>",
  "System.Collections.Generic.HashSet<>",
  "System.Collections.Generic.Queue<>",
  "System.Collections.Generic.Stack<>",
  "System.Collections.Generic.LinkedList<>",
  "System.Collections.Generic.LinkedListNode<>",
  "System.Collections.Generic.PriorityQueue<,>",
  "System.Collections.Generic.SortedDictionary<,>",
  "System.Collections.Generic.SortedList<,>",
  "System.Collections.Generic.SortedSet<>",
  "System.Collections.Generic.KeyValuePair<,>",
  "System.Collections.Generic.CollectionExtensions",
  "System.Runtime.InteropServices.CollectionsMarshal",
  "System.Array",
  "System.String",
  "System.Text.StringBuilder",
  "System.Linq.Enumerable",
];

const source = `using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
public static class Exercise {
  static readonly Dictionary<Type, string> Alias = new() {
    [typeof(void)] = "void", [typeof(object)] = "object", [typeof(string)] = "string",
    [typeof(bool)] = "bool", [typeof(int)] = "int", [typeof(uint)] = "uint", [typeof(long)] = "long",
    [typeof(ulong)] = "ulong", [typeof(short)] = "short", [typeof(ushort)] = "ushort",
    [typeof(byte)] = "byte", [typeof(sbyte)] = "sbyte", [typeof(char)] = "char",
    [typeof(float)] = "float", [typeof(double)] = "double", [typeof(decimal)] = "decimal",
    [typeof(nint)] = "nint", [typeof(nuint)] = "nuint",
  };
  static string T(Type t) {
    if (t.IsByRef) return T(t.GetElementType());
    if (t.IsPointer) return T(t.GetElementType()) + "*";
    if (t.IsArray) return T(t.GetElementType()) + "[" + new string(',', t.GetArrayRank() - 1) + "]";
    if (Alias.TryGetValue(t, out var a)) return a;
    if (t.IsGenericParameter) return t.Name;
    var u = Nullable.GetUnderlyingType(t);
    if (u != null) return T(u) + "?";
    string name = t.Name;
    int tick = name.IndexOf('\`');
    if (tick >= 0) name = name.Substring(0, tick);
    string prefix = t.IsNested && !t.IsGenericParameter ? T(t.DeclaringType) + "." : "";
    if (!t.IsGenericType) return prefix + name;
    if (t.FullName != null && t.FullName.StartsWith("System.ValueTuple\`") || t.Name.StartsWith("ValueTuple\`"))
      return "(" + string.Join(", ", t.GetGenericArguments().Select(T)) + ")";
    var args = t.GetGenericArguments();
    // Nested types repeat the outer type's generic arguments; show only their own.
    int own = t.IsNested ? args.Length - t.DeclaringType.GetGenericArguments().Length : args.Length;
    if (own <= 0) return prefix + name;
    return prefix + name + "<" + string.Join(", ", args.Skip(args.Length - own).Select(T)) + ">";
  }
  static string P(ParameterInfo p) {
    string mod = p.IsOut ? "out " : p.ParameterType.IsByRef ? (p.IsIn ? "in " : "ref ") : "";
    if (p.GetCustomAttribute<ParamArrayAttribute>() != null) mod = "params ";
    string s = mod + T(p.ParameterType) + " " + p.Name;
    if (p.HasDefaultValue) s += " = " + (p.DefaultValue == null ? (p.ParameterType.IsValueType ? "default" : "null") : p.DefaultValue is bool b ? (b ? "true" : "false") : p.DefaultValue is string str ? "\\"" + str + "\\"" : p.DefaultValue.ToString());
    return s;
  }
  static string Gen(MethodInfo m) => m.IsGenericMethodDefinition ? "<" + string.Join(", ", m.GetGenericArguments().Select(a => a.Name)) + ">" : "";
  static string J(string s) => "\\"" + s.Replace("\\\\", "\\\\\\\\").Replace("\\"", "\\\\\\"") + "\\"";
  static bool Obsolete(MemberInfo m) => m.GetCustomAttribute<ObsoleteAttribute>() != null;
  static string Item(string kind, string name, string sig, bool isStatic, bool obsolete) =>
    "{\\"kind\\":" + J(kind) + ",\\"name\\":" + J(name) + ",\\"sig\\":" + J(sig) +
    ",\\"static\\":" + (isStatic ? "true" : "false") + ",\\"obsolete\\":" + (obsolete ? "true" : "false") + "}";
  static string Describe(Type t) {
    var flags = BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly;
    var items = new List<string>();
    string self = T(t);
    string ctorName = self.Split('<')[0];
    foreach (var c in t.GetConstructors(BindingFlags.Public | BindingFlags.Instance))
      items.Add(Item("ctor", ".ctor", ctorName + "(" + string.Join(", ", c.GetParameters().Select(P)) + ")", false, Obsolete(c)));
    foreach (var p in t.GetProperties(flags)) {
      var idx = p.GetIndexParameters();
      var get = p.GetGetMethod(); var set = p.GetSetMethod();
      bool isStatic = (get ?? set).IsStatic;
      string acc = "{ " + (get != null ? "get; " : "") + (set != null ? "set; " : "") + "}";
      string sig = idx.Length > 0
        ? T(p.PropertyType) + " this[" + string.Join(", ", idx.Select(P)) + "] " + acc
        : (isStatic ? "static " : "") + T(p.PropertyType) + " " + p.Name + " " + acc;
      items.Add(Item(idx.Length > 0 ? "indexer" : "property", p.Name, sig, isStatic, Obsolete(p)));
    }
    foreach (var m in t.GetMethods(flags)) {
      if (m.IsSpecialName) continue;
      bool ext = m.IsDefined(typeof(System.Runtime.CompilerServices.ExtensionAttribute), false);
      var ps = m.GetParameters().Select(P).ToList();
      if (ext && ps.Count > 0) ps[0] = "this " + ps[0];
      string ret = (m.ReturnType.IsByRef ? "ref " : "") + T(m.ReturnType);
      string sig = (m.IsStatic ? "static " : "") + ret + " " + m.Name + Gen(m) + "(" + string.Join(", ", ps) + ")";
      items.Add(Item(ext ? "extension" : "method", m.Name, sig, m.IsStatic, Obsolete(m)));
    }
    return J(self) + ",\\"members\\":[" + string.Join(",", items) + "]";
  }
  public static string Test(int i) {
    var types = new Type[] { ${TYPES.map((t) => `typeof(${t})`).join(", ")} };
    var sb = new StringBuilder("{\\"runtime\\":" + J(RuntimeInformation.FrameworkDescription) + ",\\"types\\":{");
    for (int n = 0; n < types.Length; n++) {
      if (n > 0) sb.Append(',');
      var t = types[n];
      sb.Append(J(t.FullName)).Append(":{\\"display\\":").Append(Describe(t)).Append('}');
    }
    return sb.Append("}}").ToString();
  }
}`;

const [json] = await runExercise(source, 1);
const data = JSON.parse(json);
const out = new URL("../../lib/learn/api/dotnet.json", import.meta.url);
fs.mkdirSync(new URL(".", out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(data, null, 1) + "\n");
const total = Object.values(data.types).reduce((n, t) => n + t.members.length, 0);
console.log(`${data.runtime}: ${Object.keys(data.types).length} types, ${total} members → lib/learn/api/dotnet.json`);
