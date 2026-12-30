// The content editor saves rows of columns of blocks. A calendar app and a
// search engine need the same content as plain text.

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  '#39': "'",
  nbsp: ' '
};

export function htmlToText(html: string): string {
  return String(html ?? '')
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_match, name: string) => ENTITIES[name])
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

/** The editor's rows, or null when there is no content. */
export function parseRows(description: string | null): any[] | null {
  if (!description) return null;
  try {
    const rows = JSON.parse(description);
    return Array.isArray(rows) && rows.length > 0 ? rows : null;
  } catch {
    return null;
  }
}

function blockText(block: any): string {
  const data = block?.data ?? {};
  if (Array.isArray(data.items)) {
    return data.items
      .filter((item: unknown) => typeof item === 'string')
      .map((item: string) => `- ${htmlToText(item)}`)
      .join('\n');
  }
  return htmlToText(data.text ?? data.html ?? '');
}

export function descriptionText(description: string | null): string {
  return (parseRows(description) ?? [])
    .flatMap((row) => row?.columns ?? [])
    .flatMap((column: any) => column?.data?.blocks ?? [])
    .map(blockText)
    .filter(Boolean)
    .join('\n');
}

/** Text cut at a word, for a meta description. */
export function excerpt(text: string, maxLength = 155): string {
  const line = text.replace(/\s+/g, ' ').trim();
  if (line.length <= maxLength) return line;
  const cut = line.slice(0, maxLength);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : maxLength)}…`;
}
