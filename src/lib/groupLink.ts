const GROUP_ID = /\/groups\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;

// The group id inside a pasted group link (or a bare id), or null
export function groupIdFromLink(text: string): string | null {
  const trimmed = text.trim();
  const match = GROUP_ID.exec(trimmed);
  if (match) return match[1].toLowerCase();
  return /^[0-9a-f-]{36}$/i.test(trimmed) ? trimmed.toLowerCase() : null;
}
