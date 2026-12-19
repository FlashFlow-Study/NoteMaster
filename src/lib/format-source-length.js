export function formatSourceLength(source) {
  if (source.word_count) return `${source.word_count.toLocaleString("en-US")} words`;

  const charCount = source.char_count || 0;
  return charCount < 1000
    ? `${charCount.toLocaleString("en-US")} chars`
    : `${Math.round(charCount / 1000)}k chars`;
}
