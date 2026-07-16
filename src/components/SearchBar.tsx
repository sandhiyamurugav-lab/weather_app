import React, { useState, useEffect, useRef } from "react";
import { Search, MapPin, Loader2, X, AlertCircle } from "lucide-react";
import { GeocodingResult } from "../types";
import { PRESET_CITIES, PresetCity } from "../lib/weatherUtils";

interface SearchBarProps {
  onCitySelect: (city: { name: string; country: string; countryCode: string; lat: number; lon: number; state?: string }) => void;
  isLoading: boolean;
}

export default function SearchBar({ onCitySelect, isLoading }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setError(null);
    setShowDropdown(false);

    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`
      );
      if (!response.ok) throw new Error("Network error during lookup");
      const data = await response.json();

      if (data.results && data.results.length > 0) {
        setSuggestions(data.results);
        setShowDropdown(true);
      } else {
        setError(`City "${query}" not found. Please try again.`);
        setSuggestions([]);
      }
    } catch (err) {
      setError("Unable to locate city. Please check your network connection.");
      console.error("Geocoding error:", err);
    } finally {
      setIsSearching(false);
    }
  };

  // Instant autocomplete on typing
  useEffect(() => {
    if (query.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setError(null);
      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`
        );
        if (response.ok) {
          const data = await response.json();
          if (data.results) {
            setSuggestions(data.results);
            setShowDropdown(true);
          } else {
            setSuggestions([]);
          }
        }
      } catch (err) {
        console.error("Debounced search failed:", err);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const selectSuggestion = (city: GeocodingResult) => {
    onCitySelect({
      name: city.name,
      country: city.country,
      countryCode: city.country_code,
      lat: city.latitude,
      lon: city.longitude,
      state: city.admin1,
    });
    setQuery("");
    setShowDropdown(false);
    setError(null);
  };

  const selectPreset = (preset: PresetCity) => {
    onCitySelect({
      name: preset.name,
      country: preset.country,
      countryCode: preset.countryCode,
      lat: preset.lat,
      lon: preset.lon,
    });
    setQuery("");
    setShowDropdown(false);
    setError(null);
  };

  return (
    <div className="w-full space-y-4" id="search-container">
      <form onSubmit={handleSearchSubmit} className="relative w-full">
        <div className="relative flex items-center bg-white border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:border-indigo-500 rounded-xl shadow-xs transition duration-300">
          <div className="pl-4 text-slate-400">
            {isSearching || isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
            ) : (
              <Search className="w-5 h-5" />
            )}
          </div>
          <input
            id="city-search-input"
            type="text"
            className="w-full py-3.5 pl-3 pr-10 text-slate-800 placeholder-slate-400 focus:outline-hidden text-sm md:text-base font-sans"
            placeholder="Search for a city (e.g., Chennai, London, Tokyo...)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              id="clear-search-btn"
              type="button"
              onClick={() => {
                setQuery("");
                setError(null);
                setSuggestions([]);
              }}
              className="absolute right-3 p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Suggestion Dropdown */}
        {showDropdown && suggestions.length > 0 && (
          <div
            id="suggestions-dropdown"
            ref={dropdownRef}
            className="absolute z-50 w-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200"
          >
            <ul className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
              {suggestions.map((city, idx) => (
                <li key={`${city.latitude}-${city.longitude}-${idx}`}>
                  <button
                    id={`suggestion-item-${idx}`}
                    type="button"
                    onClick={() => selectSuggestion(city)}
                    className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-indigo-50/50 transition duration-150"
                  >
                    <div className="flex items-center space-x-3">
                      <MapPin className="w-5 h-5 text-indigo-500 shrink-0" />
                      <div>
                        <span className="font-medium text-gray-800 text-sm md:text-base">
                          {city.name}
                        </span>
                        {city.admin1 && (
                          <span className="text-gray-400 text-xs md:text-sm ml-1">
                            , {city.admin1}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-500 text-xs font-mono uppercase bg-gray-100 px-2.5 py-0.5 rounded-md">
                        {city.country_code}
                      </span>
                      <span className="text-xs text-gray-400 font-sans hidden sm:inline">
                        {city.country}
                      </span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </form>

      {/* Error Alert Box */}
      {error && (
        <div
          id="search-error-alert"
          className="flex items-center space-x-3 bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 animate-in fade-in duration-200"
        >
          <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
          <span className="text-sm font-sans font-medium">{error}</span>
        </div>
      )}

      {/* Quick Access Presets Grid */}
      <div id="presets-container" className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
          Quick Intelligence Presets
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {PRESET_CITIES.map((city) => (
            <button
              id={`preset-btn-${city.name.toLowerCase().replace(/\s+/g, "-")}`}
              key={city.name}
              type="button"
              onClick={() => selectPreset(city)}
              className="flex items-center justify-center space-x-1 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-indigo-600 rounded-lg shadow-xs hover:shadow-sm transition-all duration-200 text-xs font-sans font-medium"
            >
              <span>{city.bgEmoji}</span>
              <span>{city.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
