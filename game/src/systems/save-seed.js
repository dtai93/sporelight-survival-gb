// Reads, creates, and reloads reproducible world seeds.
export function readSeed(search = location.search) {
  const parsed = Number.parseInt(new URLSearchParams(search).get('seed') ?? '7', 10);
  return Number.isFinite(parsed) ? Math.abs(parsed) : 7;
}

export function dailySeed(date = new Date()) {
  const text = date.toISOString().slice(0, 10);
  let value = 2166136261;
  for (const character of text) value = Math.imul(value ^ character.charCodeAt(0), 16777619);
  return value >>> 0;
}

export function seedCode(seed, nights = 0) {
  return `SPL-${seed}-N${nights}`;
}

export function openSeed(seed) {
  const url = new URL(location.href);
  url.search = `?seed=${encodeURIComponent(seed)}`;
  location.href = url.href;
}
