// Use every term, including the hidden one, to order skip-counting exercises.
export function numberRange(question: {competency_id: string; visual: unknown}): number {
  const visual = question.visual;
  if (question.competency_id !== 'G1-C07' || !visual || typeof visual !== 'object'
    || !('terms' in visual) || !Array.isArray(visual.terms)) return 0;
  const largest = Math.max(...visual.terms);
  return largest <= 20 ? 0 : largest <= 50 ? 1 : 2;
}
