/** Page numbers are 1-based. Explicit selection never expands to other pages. */
export function selectPdfPages(total: number, selected?: ReadonlySet<number>, maxAll = 100): number[] {
  if (!Number.isSafeInteger(total) || total < 1) throw new Error("Invalid PDF page count.");
  if (selected && (!selected.size || selected.size > 12 || [...selected].some(n => !Number.isSafeInteger(n) || n < 1 || n > total))) {
    throw new Error("Choose up to 12 page numbers between 1 and " + total + ".");
  }
  if (!selected && total > maxAll) throw new Error("Choose a PDF of " + maxAll + " pages or fewer, or choose specific pages in the attachment picker.");
  return selected ? [...selected].sort((a,b) => a-b) : Array.from({length: total}, (_, i) => i + 1);
}
