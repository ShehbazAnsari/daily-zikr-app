// Pages kept mounted around the current one, so a turn is instant.
export const pageWindow = (cur, total) => {
  const out = [];
  for (let i = Math.max(0, cur - 1); i <= Math.min(total - 1, cur + 2); i++) out.push(i);
  return out;
};
