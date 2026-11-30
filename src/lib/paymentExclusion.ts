/** Preserve the source and previous explanation; opt-in only for imported bank evidence. */
export function paymentExclusionPatch(id: string, reason?: string, previousNote?: string | null): { excluded?: true; note?: string } {
  if (reason === undefined) return {};
  if (!/^bankbook:[^:]+:[^:]+$/.test(id) || !reason.trim()) throw new Error("Een bankregel en toelichting zijn vereist.");
  const note = `Niet dubbel meetellen: ${reason.trim()}`;
  return { excluded: true, note: previousNote?.includes(note) ? previousNote : [previousNote, note].filter(Boolean).join("\n") };
}
