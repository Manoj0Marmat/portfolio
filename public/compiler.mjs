export async function compiler(data, manifest) {
  const files = new Map();
  for (const [name, virtual, start, length] of manifest) {
    const bytes = data.subarray(start, start + length);
    files.set(name, bytes);
    files.set(virtual, bytes);
  }
  const { dotnet } = await import("./runtime/dotnet.js");
  const runtime = await dotnet
    .withResourceLoader((kind, name, url) => {
      const file = files.get(name) || files.get(url?.split("/").pop());
      if (file) return Promise.resolve(new Response(file));
    })
    .create();
  const { Program } = await runtime.getAssemblyExports("Judge.dll");
  for (const name of [
    "Private.CoreLib",
    "Runtime",
    "Collections",
    "Linq",
    "Text.Json",
    "Console",
    "Memory",
    "Text.RegularExpressions",
    "Collections.Concurrent",
    "Collections.Immutable",
    "Text.Encoding.Extensions",
    "Numerics.Vectors",
    "Runtime.Numerics",
    "Linq.Expressions",
    "ObjectModel",
  ]) {
    Program.AddReference(files.get("System." + name + ".dll"));
  }
  return Program;
}
