import React from "react";
import { Thermometer, Wind, Droplets, CloudRain, Sun, SunDim, CloudLightning, CloudSnow, CloudSun, ShieldAlert, Activity } from "lucide-react";
import { CurrentWeather } from "../types";

interface HeroCardProps {
  current: CurrentWeather;
  city: string;
  country: string;
  uvIndex?: number;
}

export function HeroCard({ current, city, country, uvIndex = 5 }: HeroCardProps) {
  // Select the primary weather icon based on weatherCode
  const getWeatherIcon = (code: number, size: string = "w-10 h-10") => {
    switch (code) {
      case 0:
        return <Sun className={`${size} text-amber-300`} />;
      case 1:
      case 2:
        return <CloudSun className={`${size} text-amber-200`} />;
      case 3:
        return <SunDim className={`${size} text-slate-200`} />;
      case 45:
      case 48:
        return <SunDim className={`${size} text-slate-300`} />;
      case 51:
      case 53:
      case 55:
      case 61:
      case 63:
      case 65:
      case 80:
      case 81:
      case 82:
        return <CloudRain className={`${size} text-blue-200`} />;
      case 71:
      case 73:
      case 75:
      case 85:
      case 86:
        return <CloudSnow className={`${size} text-sky-100`} />;
      case 95:
      case 96:
      case 99:
        return <CloudLightning className={`${size} text-indigo-300`} />;
      default:
        return <Sun className={`${size} text-amber-300`} />;
    }
  };

  const getUvLevelText = (uv: number) => {
    if (uv <= 2) return `${uv} Low`;
    if (uv <= 5) return `${uv} Moderate`;
    if (uv <= 7) return `${uv} High`;
    return `${uv} Very High`;
  };

  // Format today's date elegantly
  const formattedDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div
      id="primary-weather-hero"
      className={`flex-1 rounded-3xl p-8 text-white shadow-xl flex flex-col justify-between relative overflow-hidden transition-all duration-300 ${
        current.isDay
          ? "bg-gradient-to-br from-blue-600 to-indigo-700"
          : "bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950"
      }`}
    >
      {/* Dynamic ambient lights inside the card */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />

      <div>
        <div className="flex justify-between items-start relative z-10">
          <div>
            <h2 className="text-2xl font-bold font-sans tracking-tight">{city}, {country}</h2>
            <p className="text-blue-100/80 text-sm font-sans mt-0.5">{formattedDate}</p>
          </div>
          <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md border border-white/10 flex items-center justify-center">
            {getWeatherIcon(current.weatherCode, "w-10 h-10")}
          </div>
        </div>
        
        <div className="mt-8 relative z-10">
          <div className="text-7xl md:text-8xl font-extrabold leading-none tracking-tighter font-sans flex items-start">
            <span>{current.temperature}</span>
            <span className="text-4xl md:text-5xl font-light ml-0.5 mt-1">°</span>
          </div>
          <p className="text-lg md:text-xl mt-2 text-blue-100 font-sans font-medium flex items-center gap-2">
            <span>{current.description}</span>
            <span className="text-xs bg-white/15 px-2 py-0.5 rounded-md font-mono uppercase tracking-wider text-[10px]">
              WMO {current.weatherCode}
            </span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-white/15 relative z-10">
        <div className="flex flex-col">
          <span className="text-[10px] text-blue-200/90 font-bold uppercase tracking-widest font-mono">Feels Like</span>
          <span className="text-xl md:text-2xl font-bold mt-1 font-sans">{current.apparentTemperature}°C</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-blue-200/90 font-bold uppercase tracking-widest font-mono">UV Index</span>
          <span className="text-xl md:text-2xl font-bold mt-1 font-sans">{getUvLevelText(uvIndex)}</span>
        </div>
      </div>
    </div>
  );
}

interface SecondaryTelemetryProps {
  current: CurrentWeather;
}

export function SecondaryTelemetry({ current }: SecondaryTelemetryProps) {
  return (
    <div id="metrics-grid" className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Wind Speed Card */}
      <div
        id="metric-wind-speed"
        className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-200 flex items-center gap-4"
      >
        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
          <Wind className="w-6 h-6" />
        </div>
        <div>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Wind Speed</p>
          <p className="text-lg md:text-xl font-bold text-slate-800 font-sans mt-0.5">
            {current.windSpeed} <span className="text-xs font-semibold text-slate-400 font-sans">km/h</span>
          </p>
        </div>
      </div>

      {/* Humidity Card */}
      <div
        id="metric-humidity"
        className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-200 flex items-center gap-4"
      >
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0">
          <Droplets className="w-6 h-6" />
        </div>
        <div>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Humidity</p>
          <p className="text-lg md:text-xl font-bold text-slate-800 font-sans mt-0.5">
            {current.humidity}%
          </p>
        </div>
      </div>

      {/* Precipitation Card */}
      <div
        id="metric-precipitation"
        className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-200 flex items-center gap-4"
      >
        <div className="p-3 bg-cyan-50 text-cyan-600 rounded-xl flex items-center justify-center shrink-0">
          <CloudRain className="w-6 h-6" />
        </div>
        <div>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Precipitation</p>
          <p className="text-lg md:text-xl font-bold text-slate-800 font-sans mt-0.5">
            {current.precipitation} <span className="text-xs font-semibold text-slate-400 font-sans">mm</span>
          </p>
        </div>
      </div>
    </div>
  );
}
