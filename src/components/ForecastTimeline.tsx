import { Calendar, CloudSun, Sun, CloudRain, CloudSnow, CloudLightning, ArrowUp, ArrowDown, Droplet, ShieldAlert } from "lucide-react";
import { DailyForecast } from "../types";

interface ForecastTimelineProps {
  forecast: DailyForecast[];
}

export default function ForecastTimeline({ forecast }: ForecastTimelineProps) {
  // Translate date to day-of-week name
  const formatDayName = (dateStr: string) => {
    try {
      const dateObj = new Date(dateStr);
      // Check if dateObj is valid
      if (isNaN(dateObj.getTime())) return dateStr;
      
      const todayStr = new Date().toISOString().split("T")[0];
      const forecastDayStr = dateObj.toISOString().split("T")[0];
      
      if (todayStr === forecastDayStr) {
        return "Today";
      }

      return dateObj.toLocaleDateString("en-US", { weekday: "short", day: "numeric" });
    } catch {
      return dateStr;
    }
  };

  const getSmallWeatherIcon = (code: number) => {
    switch (code) {
      case 0:
        return <Sun className="w-8 h-8 text-amber-500" />;
      case 1:
      case 2:
        return <CloudSun className="w-8 h-8 text-amber-400" />;
      case 3:
      case 45:
      case 48:
        return <CloudSun className="w-8 h-8 text-slate-400" />;
      case 51:
      case 53:
      case 55:
      case 61:
      case 63:
      case 65:
      case 80:
      case 81:
      case 82:
        return <CloudRain className="w-8 h-8 text-blue-400" />;
      case 71:
      case 73:
      case 75:
      case 85:
      case 86:
        return <CloudSnow className="w-8 h-8 text-sky-300" />;
      case 95:
      case 96:
      case 99:
        return <CloudLightning className="w-8 h-8 text-violet-500" />;
      default:
        return <Sun className="w-8 h-8 text-amber-500" />;
    }
  };

  const getUvBadgeClass = (uv: number) => {
    if (uv <= 2) return "bg-green-50 text-green-700 border-green-100";
    if (uv <= 5) return "bg-amber-50 text-amber-700 border-amber-100";
    if (uv <= 7) return "bg-orange-50 text-orange-700 border-orange-100";
    return "bg-rose-50 text-rose-700 border-rose-100";
  };

  return (
    <div id="forecast-section" className="space-y-4">
      <div className="flex items-center space-x-2 text-slate-500">
        <Calendar className="w-5 h-5 text-blue-600" />
        <h3 className="font-bold text-slate-800 uppercase tracking-widest text-xs font-mono">
          7-Day Forecast
        </h3>
      </div>

      <div
        id="forecast-timeline-container"
        className="flex space-x-4 overflow-x-auto pb-4 pt-1 px-1 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent select-none"
      >
        {forecast.map((day, index) => (
          <div
            id={`forecast-day-card-${index}`}
            key={day.date}
            className="flex-none w-44 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between space-y-4 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300"
          >
            {/* Header: Date & Day name */}
            <div className="text-center">
              <p className="font-bold text-slate-800 text-sm font-sans">
                {formatDayName(day.date)}
              </p>
              <p className="text-slate-400 text-[10px] font-mono mt-0.5 uppercase tracking-widest">
                {day.date.substring(5)}
              </p>
            </div>

            {/* Weather Icon & Condition */}
            <div className="flex flex-col items-center space-y-2 text-center">
              {getSmallWeatherIcon(day.weatherCode)}
              <span className="text-xs font-sans font-medium text-slate-600 line-clamp-1 max-w-full">
                {day.description}
              </span>
            </div>

            {/* Temperatures Ranges */}
            <div className="bg-slate-50 rounded-xl p-2.5 flex justify-around items-center border border-slate-100">
              <div className="text-center">
                <span className="flex items-center text-[9px] text-slate-400 font-bold uppercase tracking-wider font-mono">
                  Max
                </span>
                <span className="font-bold text-slate-800 text-sm font-sans mt-0.5 block">
                  {Math.round(day.tempMax)}°
                </span>
              </div>
              <div className="h-6 w-px bg-slate-200" />
              <div className="text-center">
                <span className="flex items-center text-[9px] text-slate-400 font-bold uppercase tracking-wider font-mono">
                  Min
                </span>
                <span className="font-bold text-slate-800 text-sm font-sans mt-0.5 block">
                  {Math.round(day.tempMin)}°
                </span>
              </div>
            </div>

            {/* Secondary Forecast telemetries */}
            <div className="space-y-1.5 text-xs">
              {day.precipitationSum > 0 && (
                <div className="flex items-center justify-between text-blue-600 bg-blue-50/50 border border-blue-100 px-2 py-1 rounded-lg text-[10px]">
                  <span className="flex items-center">
                    <Droplet className="w-3 h-3 mr-1 shrink-0" />
                    Precip.
                  </span>
                  <span className="font-mono font-bold">
                    {day.precipitationSum.toFixed(1)}mm
                  </span>
                </div>
              )}
              {day.uvIndexMax !== undefined && (
                <div
                  className={`flex items-center justify-between border px-2 py-1 rounded-lg text-[10px] ${getUvBadgeClass(
                    day.uvIndexMax
                  )}`}
                >
                  <span className="flex items-center">
                    <ShieldAlert className="w-3 h-3 mr-1 shrink-0" />
                    UV Index
                  </span>
                  <span className="font-mono font-bold">
                    {Math.round(day.uvIndexMax)}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
