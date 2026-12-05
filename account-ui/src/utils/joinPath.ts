const PATH_SEPARATOR = "/";

/** Joins URL parts with exactly one slash between them. */
export function joinPath(...paths: string[]) {
  return paths
    .map((path, index) => {
      let part = path;
      if (index !== 0 && part.startsWith(PATH_SEPARATOR)) part = part.slice(1);
      if (index !== paths.length - 1 && part.endsWith(PATH_SEPARATOR)) part = part.slice(0, -1);
      return part;
    })
    .join(PATH_SEPARATOR);
}
