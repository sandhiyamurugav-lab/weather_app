export function getWeatherDescription(code: number): string {
  switch (code) {
    case 0:
      return "Clear Sky";
    case 1:
      return "Mainly Clear";
    case 2:
      return "Partly Cloudy";
    case 3:
      return "Overcast";
    case 45:
    case 48:
      return "Foggy";
    case 51:
    case 53:
    case 55:
      return "Light Drizzle";
    case 56:
    case 57:
      return "Freezing Drizzle";
    case 61:
      return "Light Rain";
    case 63:
      return "Moderate Rain";
    case 65:
      return "Heavy Rain";
    case 66:
    case 67:
      return "Freezing Rain";
    case 71:
      return "Light Snow";
    case 73:
      return "Moderate Snow";
    case 75:
      return "Heavy Snow";
    case 77:
      return "Snow Grains";
    case 80:
    case 81:
    case 82:
      return "Rain Showers";
    case 85:
    case 86:
      return "Snow Showers";
    case 95:
      return "Thunderstorm";
    case 96:
    case 99:
      return "Severe Thunderstorm";
    default:
      return "Unknown Weather";
  }
}

export function getWeatherBackground(code: number, isDay: boolean = true): string {
  // Return Tailwind classes for contextual aesthetic gradients based on conditions
  if (!isDay) {
    return "from-slate-900 via-slate-800 to-indigo-950 text-white";
  }
  switch (code) {
    case 0: // Clear
    case 1:
      return "from-sky-400 via-sky-300 to-blue-500 text-slate-900";
    case 2: // Partly cloudy
    case 3: // Overcast
      return "from-blue-300 via-slate-200 to-slate-400 text-slate-800";
    case 45: // Fog
    case 48:
      return "from-zinc-400 via-zinc-200 to-slate-300 text-slate-800";
    case 51: // Drizzle
    case 53:
    case 55:
    case 61: // Rain
    case 63:
    case 65:
    case 80:
    case 81:
    case 82:
      return "from-slate-500 via-slate-400 to-indigo-400 text-white";
    case 71: // Snow
    case 73:
    case 75:
    case 85:
    case 86:
      return "from-teal-100 via-slate-100 to-blue-200 text-slate-800";
    case 95: // Storm
    case 96:
    case 99:
      return "from-zinc-800 via-slate-900 to-violet-950 text-white";
    default:
      return "from-blue-400 to-sky-300 text-slate-900";
  }
}

export interface PresetCity {
  name: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
  bgEmoji: string;
}

export const PRESET_CITIES: PresetCity[] = [
  { name: "Chennai", country: "India", countryCode: "IN", lat: 13.0827, lon: 80.2707, bgEmoji: "🛕" },
  { name: "London", country: "United Kingdom", countryCode: "GB", lat: 51.5074, lon: -0.1278, bgEmoji: "🏰" },
  { name: "New York", country: "United States", countryCode: "US", lat: 40.7128, lon: -74.0060, bgEmoji: "🗽" },
  { name: "Tokyo", country: "Japan", countryCode: "JP", lat: 35.6762, lon: 139.6503, bgEmoji: "⛩️" },
  { name: "Sydney", country: "Australia", countryCode: "AU", lat: -33.8688, lon: 151.2093, bgEmoji: "🐨" },
  { name: "Paris", country: "France", countryCode: "FR", lat: 48.8566, lon: 2.3522, bgEmoji: "🗼" },
];
