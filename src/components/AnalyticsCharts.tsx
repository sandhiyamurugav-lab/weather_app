import { useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from "recharts";
import { BarChart3, TrendingUp, HelpCircle } from "lucide-react";
import { HourlyChartData } from "../types";

interface AnalyticsChartsProps {
  hourly: HourlyChartData[];
}

type ChartMetric = "temperature" | "humidity" | "wind";

export default function AnalyticsCharts({ hourly }: AnalyticsChartsProps) {
  const [activeMetric, setActiveMetric] = useState<ChartMetric>("temperature");

  const getMetricColor = (metric: ChartMetric) => {
    switch (metric) {
      case "temperature":
        return "#2563eb"; // Blue-600 (Geometric Balance Primary)
      case "humidity":
        return "#4f46e5"; // Indigo-600
      case "wind":
        return "#0891b2"; // Cyan-600
    }
  };

  const getMetricLabel = (metric: ChartMetric) => {
    switch (metric) {
      case "temperature":
        return "Temperature (°C)";
      case "humidity":
        return "Humidity (%)";
      case "wind":
        return "Wind Speed (km/h)";
    }
  };

  // Custom Tooltip component for Recharts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const val = payload[0].value;
      const metricLabel = activeMetric === "temperature" ? "Temp" : activeMetric === "humidity" ? "Humidity" : "Wind Speed";
      const unit = activeMetric === "temperature" ? "°C" : activeMetric === "humidity" ? "%" : " km/h";
      
      return (
        <div className="bg-slate-900 border border-slate-800 text-white rounded-xl p-3 shadow-lg font-sans text-xs space-y-1">
          <p className="font-semibold text-gray-400">Hour: {label}</p>
          <p className="font-extrabold flex items-center" style={{ color: payload[0].stroke || getMetricColor(activeMetric) }}>
            <span className="w-2.5 h-2.5 rounded-full mr-1.5 inline-block" style={{ backgroundColor: payload[0].stroke || getMetricColor(activeMetric) }} />
            {metricLabel}: {val}{unit}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div
      id="analytics-charts-card"
      className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md transition duration-300 space-y-6"
    >
      {/* Header with metric selectors */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-2 text-slate-500">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          <h3 className="font-bold text-slate-800 uppercase tracking-widest text-xs font-mono">
            Temperature Trend (24h)
          </h3>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto" id="chart-metric-selector">
          {(["temperature", "humidity", "wind"] as ChartMetric[]).map((metric) => (
            <button
              id={`metric-btn-${metric}`}
              key={metric}
              type="button"
              onClick={() => setActiveMetric(metric)}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                activeMetric === metric
                  ? "bg-white text-slate-800 shadow-xs"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              {metric}
            </button>
          ))}
        </div>
      </div>

      {/* Chart container */}
      <div className="h-[280px] w-full" id="chart-viewport">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={hourly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={getMetricColor(activeMetric)} stopOpacity={0.25} />
                <stop offset="95%" stopColor={getMetricColor(activeMetric)} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="time"
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              dy={10}
              tickFormatter={(t) => t}
            />
            <YAxis
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              dx={-5}
              domain={activeMetric === "temperature" ? ["auto", "auto"] : [0, 100]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey={activeMetric === "temperature" ? "temp" : activeMetric === "humidity" ? "humidity" : "windSpeed"}
              stroke={getMetricColor(activeMetric)}
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorMetric)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Info / Legend */}
      <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 p-4 rounded-2xl text-xs font-sans text-slate-600">
        <TrendingUp className="w-4 h-4 shrink-0 text-blue-600 animate-pulse" />
        <p>
          Currently displaying <strong>{getMetricLabel(activeMetric)}</strong> telemetry trends across a rolling 24-hour forecast cycle. Hover above the data curves to retrieve pinpoint hourly readings.
        </p>
      </div>
    </div>
  );
}
