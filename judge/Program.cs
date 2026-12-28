using System;
using System.IO;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices.JavaScript;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;

public static partial class Program
{
    static readonly List<MetadataReference> References = new();
    static MethodInfo Test;
    public static void Main() {}

    [JSExport]
    public static void AddReference(byte[] bytes) =>
        References.Add(MetadataReference.CreateFromImage(bytes));

    [JSExport]
    public static string Compile(string source)
    {
        var compilation = CSharpCompilation.Create("Attempt",
            new[] { CSharpSyntaxTree.ParseText(source) }, References,
            new CSharpCompilationOptions(OutputKind.DynamicallyLinkedLibrary, concurrentBuild: false));
        using var image = new MemoryStream();
        var result = compilation.Emit(image);
        if (!result.Success) return string.Join("\n", result.Diagnostics
            .Where(d => d.Severity == DiagnosticSeverity.Error).Take(6).Select(d => d.ToString()));
        Test = Assembly.Load(image.ToArray()).GetType("Exercise").GetMethod("Test");
        return "";
    }

    [JSExport]
    public static string Run(int i)
    {
        try { return (string)Test.Invoke(null, new object[] { i }); }
        catch (Exception e) { return "Error: " + e.GetBaseException().Message; }
    }
}

