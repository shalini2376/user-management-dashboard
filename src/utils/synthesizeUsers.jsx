
export function expandUsers(original = [], targetCount = 100) {
  if (!Array.isArray(original) || original.length === 0) return [];

  const out = [];
  let nextId = Math.max(...original.map(u => Number(u.id) || 0)) + 1;

  // push copies of original first (with original ids)
  for (const u of original) out.push(u);

  let i = 0;
  // keep adding modified clones until targetCount reached
  while (out.length < targetCount) {
    const src = original[i % original.length];
    // shallow clone
    const clone = { ...src };

    // assign a new id
    clone.id = nextId++;

    // slightly tweak email and/or names to avoid exact duplicates
    const emailParts = (clone.email || 'user@example.com').split('@');
    const local = emailParts[0] || 'user';
    const domain = emailParts[1] || 'example.com';
    clone.email = `${local}+${clone.id}@${domain}`; // e.g., alice+11@example.com

    // optionally tweak the name to indicate duplication
    clone.firstName = `${clone.firstName}`;
    clone.lastName = `${clone.lastName} ${Math.floor(clone.id / 10)}`; // small suffix

    out.push(clone);
    i += 1;
  }

  return out;
}
