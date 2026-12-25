export function parseDependencies(input: string): string[] | null {
  const packages = input.split("\n").map((line) => line.trim()).filter(Boolean);
  if (!packages.length) return null;
  const valid = packages.every((item) => /^(@[^/]+\/[^@]+|[^@]+)@[^\s@]+$/.test(item));
  return valid ? packages : null;
}
