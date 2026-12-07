// Character-level LCS diff for child-friendly spelling feedback (Richtig schreiben & Hör-Diktat)

export function computeSpellingDiff(userRaw, targetRaw) {
  const a = [...String(userRaw ?? '').trim()];
  const b = [...String(targetRaw ?? '').trim()];
  const m = a.length;
  const n = b.length;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const ops = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      ops.push({ type: 'ok', ch: a[i - 1] });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      ops.push({ type: 'miss', ch: b[j - 1] });
      j--;
    } else {
      ops.push({ type: 'bad', ch: a[i - 1] });
      i--;
    }
  }

  return ops.reverse();
}

export function normalizeAnswer(str, { caseSensitive = true } = {}) {
  const cleaned = String(str ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[„“”]/g, '"')
    .replace(/[’‘]/g, "'");
  return caseSensitive ? cleaned : cleaned.toLowerCase();
}
