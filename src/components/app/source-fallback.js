export function sourceFallback(count) {
  if (count == null || count === "") return "No description yet.";
  const total = Number(count);
  if (!Number.isFinite(total)) return "No description yet.";
  if (total === 0) return "No sources yet.";
  return total === 1 ? "1 source" : `${total} sources`;
}
