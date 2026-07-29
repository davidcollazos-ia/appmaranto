try {
  await import("./build_campamento_sheet.mjs");
} catch (error) {
  console.error("BUILDER_ERROR:", error?.message ?? String(error));
  if (error?.stack) {
    console.error(error.stack.split("\n").filter((line) => line.includes("build_campamento") || line.startsWith("Error") || line.startsWith("TypeError") || line.startsWith("ReferenceError")).join("\n"));
  }
  process.exitCode = 1;
}
