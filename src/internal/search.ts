/** Letters that Unicode does not split into a base letter and an accent. */
const LETTERS: Record<string, string> = { ł: 'l', đ: 'd', ð: 'd', ø: 'o', ħ: 'h', ı: 'i', ß: 'ss', æ: 'ae', œ: 'oe', þ: 'th' };

/** Lower case without accents, so "lodz" and "ŁÓDŹ" compare equal. */
export const foldText = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[łđðøħıßæœþ]/g, (c) => LETTERS[c]!);

/** Whether every word of `query` appears somewhere in `folded` (text already through foldText). */
export const matchesWords = (folded: string, query: string) => foldText(query).split(/\s+/).every((w) => folded.includes(w));
