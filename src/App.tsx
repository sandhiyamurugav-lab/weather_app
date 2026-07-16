import { useState, useEffect, useCallback } from "react";
import { CloudSun, RefreshCw, AlertCircle, Compass, HelpCircle, Activity } from "lucide-react";

import SearchBar from "./components/SearchBar";
import { HeroCard, SecondaryTelemetry } from "./components/TelemetryCards";
import ForecastTimeline from "./components/ForecastTimeline";
import AnalyticsCharts from "./components/AnalyticsCharts";
import SmartRecommendations from "./components/SmartRecommendations";

import { WeatherData, SmartInsights, CurrentWeather, DailyForecast, HourlyChartData } from "./types";
import { getWeatherDescription } from "./lib/weatherUtils";

export default function App() {
  const [activeCity, setActiveCity] = useState({
    name: "Chennai",
    country: "India",
    countryCode: "IN",
    lat: 13.0827,
    lon: 80.2707,
    state: "Tamil Nadu",
  });

  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [insights, setInsights] = useState<SmartInsights | null>(null);
  
  const [isWeatherLoading, setIsWeatherLoading] = useState(false);
  const [isInsightsLoading, setIsInsightsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Core weather fetch function
  const fetchWeather = useCallback(async (city: typeof activeCity) => {
    setIsWeatherLoading(true);
    setIsInsightsLoading(true);
    setError(null);

    try {
      // 1. Fetch current, hourly and daily data from free Open-Meteo API
      const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,uv_index_max&timezone=auto`;
      
      const response = await fetch(forecastUrl);
      if (!response.ok) {
        throw new Error("Unable to retrieve weather data from metrics server.");
      }
      
      const data = await response.json();
      
      // 2. Parse current conditions
      const currentCode = data.current.weather_code;
      const currentWeather: CurrentWeather = {
        temperature: Math.round(data.current.temperature_2m),
        apparentTemperature: Math.round(data.current.apparent_temperature),
        humidity: Math.round(data.current.relative_humidity_2m),
        windSpeed: Math.round(data.current.wind_speed_10m),
        isDay: data.current.is_day === 1,
        precipitation: data.current.precipitation,
        weatherCode: currentCode,
        description: getWeatherDescription(currentCode),
      };

      // 3. Parse first 24 points of hourly forecast for analytical graphs
      const hourlyChartData: HourlyChartData[] = [];
      const nowHour = new Date().getHours();
      
      for (let i = 0; i < 24; i++) {
        const rawTime = data.hourly.time[i];
        // Convert ISO 8601 string into localized hour format
        const hourValue = rawTime.split("T")[1]; // "08:00"
        
        hourlyChartData.push({
          time: hourValue,
          temp: data.hourly.temperature_2m[i],
          humidity: Math.round(data.hourly.relative_humidity_2m[i]),
          windSpeed: Math.round(data.hourly.wind_speed_10m[i]),
        });
      }

      // 4. Parse 7-day weather forecast
      const dailyForecasts: DailyForecast[] = [];
      for (let i = 0; i < 7; i++) {
        const dayCode = data.daily.weather_code[i];
        dailyForecasts.push({
          date: data.daily.time[i],
          weatherCode: dayCode,
          tempMax: data.daily.temperature_2m_max[i],
          tempMin: data.daily.temperature_2m_min[i],
          precipitationSum: data.daily.precipitation_sum[i] || 0,
          uvIndexMax: data.daily.uv_index_max[i] || 0,
          description: getWeatherDescription(dayCode),
        });
      }

      // 5. Consolidate into React state
      const consolidatedWeather: WeatherData = {
        city: city.name,
        country: city.country,
        state: city.state,
        countryCode: city.countryCode,
        lat: city.lat,
        lon: city.lon,
        current: currentWeather,
        daily: dailyForecasts,
        hourly: hourlyChartData,
      };

      setWeatherData(consolidatedWeather);
      setIsWeatherLoading(false);

      // 6. Fetch Gemini AI / Fallback recommendations in the background
      fetchInsights(consolidatedWeather);

    } catch (err: any) {
      console.error("Dashboard weather fetch failure:", err);
      setError(err.message || "An unexpected error occurred while compiling weather intelligence.");
      setIsWeatherLoading(false);
      setIsInsightsLoading(false);
    }
  }, []);

  // Fetch smart insights from our backend server
  const fetchInsights = async (weather: WeatherData) => {
    try {
      const forecastSummary = `Next 7 days outlook shows maximum temps around ${Math.max(...weather.daily.map(d => d.tempMax))}°C and minimums around ${Math.min(...weather.daily.map(d => d.tempMin))}°C. UV ratings peak around ${Math.max(...weather.daily.map(d => d.uvIndexMax))}.`;
      
      const response = await fetch("/api/weather-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: weather.city,
          temp: weather.current.temperature,
          humidity: weather.current.humidity,
          windSpeed: weather.current.windSpeed,
          description: weather.current.description,
          forecastSummary: forecastSummary,
        }),
      });

      if (!response.ok) {
        throw new Error("Insights endpoint returned non-OK status");
      }

      const recommendationData = await response.json();
      setInsights(recommendationData);
    } catch (err) {
      console.error("Fallback insights triggered due to backend API error:", err);
      // Backend automatically serves rule-based fallbacks even on errors, but let's be safe.
    } finally {
      setIsInsightsLoading(false);
    }
  };

  // Trigger weather loading on city select
  const handleCitySelect = (selected: typeof activeCity) => {
    setActiveCity(selected);
  };

  // Keep activeCity synchronized in effect
  useEffect(() => {
    fetchWeather(activeCity);
  }, [activeCity, fetchWeather]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8 flex flex-col justify-between" id="app-viewport">
      <div className="max-w-[1200px] w-full mx-auto flex-1 flex flex-col">
        {/* Header Section */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4" id="main-header">
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Weather Intelligence</span>
            <h1 className="text-3xl font-light tracking-tight text-slate-800 font-sans">
              Dashboard <span className="font-bold">v.2.4</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center space-x-1.5 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg text-emerald-700 text-[10px] font-bold uppercase tracking-wider font-mono">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span>API Connected</span>
            </div>
            <button
              id="header-refresh-btn"
              onClick={() => fetchWeather(activeCity)}
              disabled={isWeatherLoading}
              className="p-2 border border-slate-200 text-slate-500 hover:text-blue-600 hover:border-slate-300 rounded-lg bg-white shadow-xs hover:bg-slate-50 transition-all duration-200 disabled:opacity-50 flex items-center justify-center cursor-pointer"
              title="Refresh Current Telemetry"
            >
              <RefreshCw className={`w-4 h-4 ${isWeatherLoading ? "animate-spin text-blue-500" : ""}`} />
            </button>
          </div>
        </header>

        {/* Row 1: Search and Preset Selection */}
        <section id="search-section" className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm mb-6">
          <SearchBar onCitySelect={handleCitySelect} isLoading={isWeatherLoading} />
        </section>

        {/* Global Error State */}
        {error && (
          <section
            id="global-error-card"
            className="flex items-center space-x-4 bg-red-50 border border-red-200 rounded-3xl p-6 text-red-800 shadow-sm mb-6 animate-in slide-in-from-top-4 duration-300"
          >
            <div className="bg-red-500 text-white p-3 rounded-2xl">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold font-sans text-base">Data Retrieval Failure</h3>
              <p className="text-sm font-sans mt-0.5 text-red-600/95">{error}</p>
              <button
                id="error-retry-btn"
                onClick={() => fetchWeather(activeCity)}
                className="mt-3 inline-flex items-center space-x-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-sans font-semibold px-4 py-2 rounded-xl transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Connection</span>
              </button>
            </div>
          </section>
        )}

        {/* Primary Dashboards layout */}
        {!error && weatherData && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1" id="dashboards-grid">
            {/* Left Panel: Current Weather & Recs (col-span-4) */}
            <div className="lg:col-span-4 flex flex-col gap-6" id="left-dash-column">
              {/* Big Hero Card */}
              <HeroCard
                current={weatherData.current}
                city={weatherData.city}
                country={weatherData.countryCode}
                uvIndex={weatherData.daily[0]?.uvIndexMax}
              />
              
              {/* Smart Recommendations */}
              <SmartRecommendations
                insights={insights}
                isLoading={isInsightsLoading}
                city={weatherData.city}
              />
            </div>

            {/* Right Panel: Telemetry, Charts, Forecast (col-span-8) */}
            <div className="lg:col-span-8 flex flex-col gap-6" id="right-dash-column">
              {/* Telemetry Row */}
              <SecondaryTelemetry current={weatherData.current} />

              {/* Analytics Chart */}
              <AnalyticsCharts hourly={weatherData.hourly} />
              
              {/* Forecast Strip */}
              <ForecastTimeline forecast={weatherData.daily} />
            </div>
          </div>
        )}

        {/* Full View Loader (when initially loading and no data exists yet) */}
        {isWeatherLoading && !weatherData && (
          <section
            id="dashboard-full-loader"
            className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 rounded-3xl shadow-sm space-y-4 flex-1"
          >
            <div className="relative flex items-center justify-center">
              <LoaderCirclePulse />
            </div>
            <div className="text-center space-y-1.5 animate-pulse">
              <p className="font-bold text-slate-800 text-lg font-sans">
                Analyzing Weather Telemetries...
              </p>
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">
                Connecting To Open-Meteo & Gemini APIs
              </p>
            </div>
          </section>
        )}
      </div>

      {/* Footer/Status Bar conforming to Geometric Balance spec */}
      <footer className="max-w-[1200px] w-full mx-auto mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center text-[10px] font-mono text-slate-400 uppercase tracking-widest gap-2" id="main-footer">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          <span>Systems Online: Open-Meteo API Connected</span>
        </div>
        <div>Last Synced: {new Date().toLocaleTimeString()}</div>
      </footer>
    </div>
  );
}

// Visual Pulse widget for loader
function LoaderCirclePulse() {
  return (
    <div className="relative w-16 h-16 flex items-center justify-center">
      <div className="absolute w-12 h-12 bg-indigo-600/15 rounded-full animate-ping" />
      <div className="absolute w-10 h-10 bg-indigo-600/30 rounded-full animate-pulse" />
      <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center shadow-md">
        <Activity className="w-3.5 h-3.5 text-white animate-pulse" />
      </div>
    </div>
  );
}
