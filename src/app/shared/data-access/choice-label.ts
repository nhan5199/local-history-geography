// Printed exam letters are a display convention, not part of the answer identity.
const printedLabel = /^\s*([A-Da-d])[.)]\s+/;

export function choiceText(option: string, options: readonly string[] = []): string {
  if (options.length < 2 || options.length > 4) return option;
  const labels = options.map(value => printedLabel.exec(value)?.[1].toUpperCase());
  // Only strip a complete, unique sequence; preserve actual text such as "A", "Hình A",
  // or an isolated letter-prefixed answer in a list of ordinary words.
  if (!labels.every(Boolean) || new Set(labels).size !== options.length ||
      !Array.from({ length: options.length }, (_, i) => String.fromCharCode(65 + i)).every(label => labels.includes(label))) return option;
  const bodies = options.map(value => value.replace(printedLabel, ''));
  if (bodies.some(value => !value.trim()) || new Set(bodies).size !== bodies.length) return option;
  return option.replace(printedLabel, '');
}
