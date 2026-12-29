// The XP level a child has reached from how many tasks they have ticked off in total.
export function getLevel(totalCompleted: number): { level: number; xp: number; xpToNext: number; title: string } {
  const thresholds = [0, 5, 15, 30, 50, 80, 120, 170, 230, 300, 400];
  const titles = [
    '🌱 Nybörjare', '📚 Läsare', '✏️ Flitig', '🧠 Smart', '⚡ Snabb',
    '🔥 Eldsjäl', '💎 Diamant', '🚀 Raket', '👑 Mästare', '🏆 Legend', '🌟 Superstjärna'
  ];

  let level = 0;
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (totalCompleted >= (thresholds[i] ?? 0)) {
      level = i;
      break;
    }
  }

  const currentThreshold = thresholds[level] || 0;
  const nextThreshold = thresholds[level + 1] || currentThreshold + 100;
  const xp = totalCompleted - currentThreshold;
  const xpToNext = nextThreshold - currentThreshold;

  return { level, xp, xpToNext, title: titles[Math.min(level, titles.length - 1)] ?? '' };
}
