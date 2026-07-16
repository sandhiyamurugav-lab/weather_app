export interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string; // State / Province
  country_code: string;
}

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  isDay: boolean;
  precipitation: number;
  weatherCode: number;
  description: string;
}

export interface DailyForecast {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationSum: number;
  uvIndexMax: number;
  description: string;
}

export interface HourlyChartData {
  time: string; // e.g., "08:00"
  temp: number;
  humidity: number;
  windSpeed: number;
}

export interface WeatherData {
  city: string;
  country: string;
  state?: string;
  countryCode: string;
  lat: number;
  lon: number;
  current: CurrentWeather;
  daily: DailyForecast[];
  hourly: HourlyChartData[];
}

export interface SmartInsights {
  clothing: string;
  travel: string;
  activities: string;
  summary: string;
  isAI?: boolean;
}
