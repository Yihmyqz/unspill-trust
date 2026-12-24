/** The approved plan is the only source of inclusion decisions. */
export function includedIds(items: readonly {id: string; included: boolean}[]): ReadonlyMap<string, boolean> {
  const result = new Map<string, boolean>();
  for (const item of items) {
    if (result.has(item.id)) throw new Error("Duplicate context item.");
    result.set(item.id, item.included === true);
  }
  return result;
}
