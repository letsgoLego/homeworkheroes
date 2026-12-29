// What the day's forecast means for the school bag: the same icon and tip as the web's Packa tab.
const RAINY_CODES = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99];

export function weatherIcon(code: number): string {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code <= 48) return "🌫️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "❄️";
  if (code <= 82) return "🌧️";
  if (code <= 86) return "🌨️";
  return "⛈️";
}

export function weatherTip(temperature: number, code: number, rainChance: number): string {
  const tips: string[] = [];
  if (RAINY_CODES.includes(code) || rainChance > 50) tips.push("Ta med regnjacka");
  if (temperature < 10) tips.push("Klä dig varmt");
  if (temperature > 20) tips.push("Glöm inte vattenflaska");
  return tips.join(" • ") || "Bra väder idag!";
}
