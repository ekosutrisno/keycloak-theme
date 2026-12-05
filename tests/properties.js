/** Parses a Java .properties file's text: key=value lines, # comments skipped, both sides trimmed. */
export function parseProperties(text) {
  const entries = {};
  for (const line of text.split("\n")) {
    if (line.trimStart().startsWith("#") || !line.includes("=")) continue;
    const at = line.indexOf("=");
    entries[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  return entries;
}
