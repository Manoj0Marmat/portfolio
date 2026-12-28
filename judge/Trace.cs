using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices.JavaScript;
using System.Text;
using System.Text.Json;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

public static partial class Program
{
    // Capture only assigned locals, without evaluating arbitrary expressions.
    [JSExport]
    public static string CompileDebug(string source)
    {
        var tree = CSharpSyntaxTree.ParseText(source);
        var compilation = CSharpCompilation.Create("Inspect", new[] { tree }, References,
            new CSharpCompilationOptions(OutputKind.DynamicallyLinkedLibrary, concurrentBuild: false));
        var errors = compilation.GetDiagnostics().Where(d => d.Severity == DiagnosticSeverity.Error).Take(6).ToArray();
        if (errors.Length != 0) return string.Join("\n", errors.Select(e => e.ToString()));
        var model = compilation.GetSemanticModel(tree);
        var edits = new SortedDictionary<int, string>();
        void Add(int at, string value) => edits[at] = edits.GetValueOrDefault(at, "") + value;
        int hits = 0;
        foreach (var node in tree.GetRoot().DescendantNodes())
        {
            var span = node.GetLocation().GetMappedLineSpan();
            if (span.Path != "Solution.cs" || node.Ancestors().Any(n => n is AnonymousFunctionExpressionSyntax)) continue;
            var method = node as MethodDeclarationSyntax;
            var local = node as LocalFunctionStatementSyntax;
            var body = method?.Body ?? local?.Body;
            var name = method?.Identifier.ValueText ?? local?.Identifier.ValueText;
            if (body != null)
                Add(body.OpenBraceToken.Span.End, "using var __frame" + node.SpanStart + "=__Log.Enter(\"" + name + "\");");
            if (node is not StatementSyntax st || st is BlockSyntax or LocalFunctionStatementSyntax
                or LabeledStatementSyntax or EmptyStatementSyntax) continue;
            if (!st.Ancestors().Any(n => n is MethodDeclarationSyntax)) continue;
            var flow = model.AnalyzeDataFlow(st);
            var vars = model.LookupSymbols(st.SpanStart)
                .Where(v => v is ILocalSymbol or IParameterSymbol)
                .Where(v => !v.IsImplicitlyDeclared && flow.DefinitelyAssignedOnEntry.Contains(v, SymbolEqualityComparer.Default))
                .Where(v => !(v is ILocalSymbol l ? l.Type : ((IParameterSymbol)v).Type).IsRefLikeType)
                .Take(32).Select(v => "\"" + v.Name + "\",@" + v.Name);
            var embedded = st.Parent is not (BlockSyntax or SwitchSectionSyntax);
            var line = span.StartLinePosition.Line + 1;
            Add(st.SpanStart, (embedded ? "{" : "") + "__Log.Hit(" + line + ",new object?[]{" + string.Join(",",vars) + "});");
            if (embedded) Add(st.Span.End, "}");
            hits++;
        }
        if (hits == 0) return "Use a method with braces and statements to record steps. Expression-only methods are not traced.";
        var result = new StringBuilder(source);
        foreach (var edit in edits.Reverse()) result.Insert(edit.Key, edit.Value);
        return Compile(result.ToString() + TraceSupport);
    }

    [JSExport]
    public static string RunDebug(int id)
    {
        var trace = Test.DeclaringType.Assembly.GetType("__Log");
        trace.GetMethod("Reset").Invoke(null, null);
        var original = Console.Out;
        var output = new LimitedOutput();
        string actual;
        try { Console.SetOut(output); actual = Run(id); }
        finally { Console.SetOut(original); }
        string steps = (string)trace.GetMethod("Read").Invoke(null, null);
        return JsonSerializer.Serialize(new Dictionary<string,string> {
            ["actual"] = actual.Length > 4096 ? "Output exceeds 4096 characters" : actual,
            ["steps"] = steps, ["console"] = output.ToString()
        });
    }
    sealed class LimitedOutput : StringWriter
    {
        public override void Write(char c) { if(GetStringBuilder().Length < 8192) base.Write(c); }
        public override void Write(string s) { if(s != null) base.Write(s.Substring(0,Math.Min(s.Length,Math.Max(0,8192-GetStringBuilder().Length)))); }
    }
    const string TraceSupport = """

static class __Log {
    static List<string> stack = new();
    static List<string> steps = new();
    static int bytes;
    public static void Reset() { steps.Clear(); stack.Clear(); bytes = 0; }
    sealed class Frame : IDisposable { public void Dispose() => stack.RemoveAt(stack.Count-1); }
    public static IDisposable Enter(string method) {
        if(stack.Count >= 64) throw new Exception("Debug recursion limit (64 frames)");
        stack.Add(method);
        return new Frame();
    }
    static object? Snapshot(object? value,int depth,ref int left) {
        if (--left < 0 || depth > 7) return "…";
        if (value == null || value is bool || value is int || value is short || value is byte || value is decimal) return value;
        if (value is string s) return s.Length > 256 ? s[..256]+"…" : s;
        if (value is Node n) return new Dictionary<string,object?> {["Value"]=n.Value,["Next"]=Snapshot(n.Next,depth+1,ref left)};
        if (value is Tree t) return new Dictionary<string,object?> {["Value"]=t.Value,["Left"]=Snapshot(t.Left,depth+1,ref left),["Right"]=Snapshot(t.Right,depth+1,ref left)};
        var type=value.GetType();
        if (value is long number && number >= -9007199254740991L && number <= 9007199254740991L) return number;
        if(type.IsPrimitive || type.IsEnum || type.FullName?.StartsWith("System.ValueTuple")==true) return value.ToString();
        if (value is Array matrix && matrix.Rank==2) {
            var rows=new List<List<object?>>();
            for(int i=0;i<matrix.GetLength(0)&&i<32&&left>0;i++){
                var row=new List<object?>();
                rows.Add(row);
                for(int j=0;j<matrix.GetLength(1)&&j<32&&left>0;j++)
                    row.Add(Snapshot(matrix.GetValue(i,j),depth+1,ref left));
            }
            return rows;
        }
        if (value is System.Collections.IDictionary dict && type.Namespace=="System.Collections.Generic") {
            var pairs=new Dictionary<string,object?>();
            foreach(System.Collections.DictionaryEntry pair in dict){
                if(left<=0 || pairs.Count>=32){ pairs["…"]="truncated"; break; }
                pairs[pair.Key.ToString()!]=Snapshot(pair.Value,depth+1,ref left);
            }
            return pairs;
        }
        if (value is System.Collections.IEnumerable items && (type.IsArray || type.Namespace=="System.Collections.Generic")) {
            var list=new List<object?>();
            foreach(var item in items) {
                if(left<=0 || list.Count>=48){ list.Add("…"); break; }
                list.Add(Snapshot(item,depth+1,ref left));
            }
            return list;
        }
        return "<"+type.Name+">";
    }
    public static void Hit(int line,object?[] pairs) {
        if(steps.Count>=1500 || bytes>=1500000) throw new Exception("Trace limit reached. Try smaller inputs.");
        var vars=new Dictionary<string,object?>();
        int left=180;
        for(int i=0;i<pairs.Length;i+=2) {
            try { vars[(string)pairs[i]!]=Snapshot(pairs[i+1],0,ref left); }
            catch(Exception) { vars[(string)pairs[i]!]="<unavailable>"; }
        }
        string point=JsonSerializer.Serialize(new object[]{line,stack,vars});
        bytes+=point.Length;
        steps.Add(point);
    }
    public static string Read() => "["+string.Join(",",steps)+"]";
}
""";
}
