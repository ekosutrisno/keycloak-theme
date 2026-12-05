export type Links = {
  prev?: Record<string, string>;
  next?: Record<string, string>;
};

/** Reads the `Link` paging header (rel="next" / rel="prev") into query parameters. */
export function parseLinks(response: Response): Links {
  const header = response.headers.get("link");
  if (!header) return {};

  return header.split(/,\s*</).reduce<Links>((acc, link) => {
    const matcher = /<?([^>]*)>(.*)/.exec(link);
    if (!matcher) return acc;
    const rel = /\s*(.+)\s*=\s*"?([^"]+)"?/.exec(matcher[2]);
    if (rel && (rel[2] === "next" || rel[2] === "prev")) {
      acc[rel[2]] = Object.fromEntries(new URL(matcher[1]).searchParams.entries());
    }
    return acc;
  }, {});
}
