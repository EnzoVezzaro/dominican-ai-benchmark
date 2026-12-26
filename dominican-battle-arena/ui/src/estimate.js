/** Rough token estimate (~4 characters per token). */
export function estimateTokens(text) {
  if (!text) return 0;
  return Math.max(1, Math.round(String(text).length / 4));
}

/** Estimate input/output tokens for one model response. */
export function estimateUsage({ system = '', prompt = '', output = '' }) {
  return {
    inputTokens: estimateTokens(`${system}\n\n${prompt}`),
    outputTokens: estimateTokens(output),
  };
}
