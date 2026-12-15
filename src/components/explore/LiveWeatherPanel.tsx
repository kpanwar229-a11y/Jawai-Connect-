import { useCallback, useEffect, useState } from 'react';
import {
  Cloud,
  Droplets,
  Moon,
  RefreshCw,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from 'lucide-react';

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number;
    apparent_temperature?: number;
    relative_humidity_2m?: number;
    cloud_cover?: number;
    wind_speed_10m?: number;
    weather_code?: number;
  };
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    sunrise?: string[];
    sunset?: string[];
    precipitation_probability_max?: number[];
  };
}

type TempUnit = 'F' | 'C';

function cToF(c: number): number {
  return (c * 9) / 5 + 32;
}

function formatTemp(c: number | undefined, unit: TempUnit): string {
  if (c === undefined) return `--°${unit}`;
  return `${Math.round(unit === 'F' ? cToF(c) : c)}°${unit}`;
}

function formatWind(kmh: number | undefined, unit: TempUnit): string {
  if (kmh === undefined) return '--';
  if (unit === 'F') {
    return `${Math.round(kmh * 0.621371)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

function describeWeatherCode(code: number | undefined): string {
  if (code === undefined) return 'Clear Conditions';
  if (code === 0) return 'Clear Sky';
  if (code <= 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Morning Mist / Fog';
  if (code >= 51 && code <= 67) return 'Light Rain Showers';
  if (code >= 80 && code <= 82) return 'Passing Rain Showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Pleasant Weather';
}

function formatClock(iso?: string): string {
  if (!iso || !iso.includes('T')) return '--:--';
  const timePart = iso.split('T')[1]?.slice(0, 5) || '';
  const [hStr, mStr] = timePart.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return timePart;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function addMinutesToClock(iso: string | undefined, offsetMinutes: number): string {
  if (!iso || !iso.includes('T')) return '--:--';
  const timePart = iso.split('T')[1]?.slice(0, 5) || '';
  const [hStr, mStr] = timePart.split(':');
  const total = Number(hStr) * 60 + Number(mStr) + offsetMinutes;
  if (!Number.isFinite(total)) return '--:--';
  const wrapped = ((total % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function formatShortDay(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function LiveWeatherPanel() {
  const [unit, setUnit] = useState<TempUnit>('F');
  const [data, setData] = useState<OpenMeteoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchWeather = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const url =
        'https://api.open-meteo.com/v1/forecast?latitude=25.0938&longitude=73.1518&current=temperature_2m,relative_humidity_2m,apparent_temperature,cloud_cover,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=7';
      const res = await fetch(url);
      if (!res.ok) throw new Error('Weather API unavailable');
      const json = (await res.json()) as OpenMeteoResponse;
      setData(json);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchWeather();
  }, [fetchWeather]);

  const current = data?.current;
  const daily = data?.daily;
  const todaySunrise = daily?.sunrise?.[0];
  const todaySunset = daily?.sunset?.[0];
  const cloudCover = current?.cloud_cover ?? 20;

  const stargazingLabel =
    cloudCover <= 25
      ? 'Excellent (Crystal Clear Sky)'
      : cloudCover <= 55
        ? 'Good (Light Scattered Clouds)'
        : 'Fair (Cloudy Conditions)';

  const currentTemp = current?.temperature_2m;
  const dressTip =
    currentTemp === undefined
      ? 'Pack breathable daylight layers and a light windproof jacket for pre-dawn open-jeep drives.'
      : currentTemp < 18
        ? 'Cool desert-valley air — pack a warm windproof fleece or jacket for early morning open-jeep safaris.'
        : currentTemp > 33
          ? 'Warm Rajasthan afternoon ahead — wear breathable cottons, sunglasses, and carry drinking water.'
          : 'Ideal comfortable safari weather — light windproof layer for sunrise and breezy cottons midday.';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-[#1C3B2E] tabular-nums">
            25.0938° N, 73.1518° E · Open-Meteo Live Feed
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1">
            Live Jawai Weather &amp; Safari Golden Hour
          </h2>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div
            role="group"
            aria-label="Temperature unit"
            className="inline-flex items-center rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] p-0.5"
          >
            <button
              type="button"
              onClick={() => setUnit('F')}
              aria-pressed={unit === 'F'}
              className={`h-9 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                unit === 'F'
                  ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                  : 'text-[#4C524E] hover:text-[#1A1D1B]'
              }`}
            >
              °F
            </button>
            <button
              type="button"
              onClick={() => setUnit('C')}
              aria-pressed={unit === 'C'}
              className={`h-9 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                unit === 'C'
                  ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                  : 'text-[#4C524E] hover:text-[#1A1D1B]'
              }`}
            >
              °C
            </button>
          </div>

          <button
            type="button"
            onClick={() => void fetchWeather()}
            disabled={loading}
            className="h-10 px-4 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-sm font-medium text-[#1A1D1B] hover:border-[#1C3B2E] inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && !data ? (
        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-3">
          <p className="text-sm text-[#4C524E]">
            Could not reach the live weather feed right now. Please retry below.
          </p>
          <button
            type="button"
            onClick={() => void fetchWeather()}
            className="h-10 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium cursor-pointer"
          >
            Retry Weather
          </button>
        </div>
      ) : (
        <>
          {/* Top Metric Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Main Current Conditions */}
            <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C9] bg-[#1C3B2E] text-[#FDFCF9] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#D6A461] font-medium">Right Now at Jawai Dam</p>
                  <div className="flex items-baseline gap-3 mt-2">
                    <p className="font-serif text-5xl sm:text-6xl font-medium tabular-nums">
                      {formatTemp(current?.temperature_2m, unit)}
                    </p>
                    {current?.temperature_2m !== undefined && (
                      <span className="text-sm font-mono text-[#D6A461] tabular-nums">
                        ({formatTemp(current.temperature_2m, unit === 'F' ? 'C' : 'F')})
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#EFEAE0] mt-1">
                    {describeWeatherCode(current?.weather_code)}
                  </p>
                </div>
                <Sun className="w-11 h-11 text-[#D6A461] shrink-0" aria-hidden="true" />
              </div>

              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#FDFCF9]/15 text-xs">
                <div>
                  <span className="text-[#C7C2B8] inline-flex items-center gap-1">
                    <Thermometer className="w-3.5 h-3.5" aria-hidden="true" />
                    Feels Like
                  </span>
                  <p className="text-sm font-semibold mt-1 tabular-nums">
                    {formatTemp(current?.apparent_temperature, unit)}
                  </p>
                </div>
                <div>
                  <span className="text-[#C7C2B8] inline-flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5" aria-hidden="true" />
                    Humidity
                  </span>
                  <p className="text-sm font-semibold mt-1 tabular-nums">
                    {current?.relative_humidity_2m !== undefined
                      ? `${current.relative_humidity_2m}%`
                      : '--'}
                  </p>
                </div>
                <div>
                  <span className="text-[#C7C2B8] inline-flex items-center gap-1">
                    <Wind className="w-3.5 h-3.5" aria-hidden="true" />
                    Wind
                  </span>
                  <p className="text-sm font-semibold mt-1 tabular-nums">
                    {formatWind(current?.wind_speed_10m, unit)}
                  </p>
                </div>
              </div>
            </div>

            {/* Golden Hour & Stargazing Card */}
            <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-7 space-y-5">
              <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                Today’s Safari Light &amp; Golden Hour
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] p-4 space-y-1">
                  <p className="text-xs text-[#4C524E] inline-flex items-center gap-1.5">
                    <Sunrise className="w-4 h-4 text-[#D6A461]" aria-hidden="true" />
                    <span>Sunrise</span>
                  </p>
                  <p className="font-serif text-xl font-medium text-[#1A1D1B] tabular-nums">
                    {formatClock(todaySunrise)}
                  </p>
                  <p className="text-xs text-[#1C3B2E]">
                    Morning Glow: {formatClock(todaySunrise)} –{' '}
                    {addMinutesToClock(todaySunrise, 60)}
                  </p>
                </div>

                <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] p-4 space-y-1">
                  <p className="text-xs text-[#4C524E] inline-flex items-center gap-1.5">
                    <Sunset className="w-4 h-4 text-[#D6A461]" aria-hidden="true" />
                    <span>Sunset</span>
                  </p>
                  <p className="font-serif text-xl font-medium text-[#1A1D1B] tabular-nums">
                    {formatClock(todaySunset)}
                  </p>
                  <p className="text-xs text-[#1C3B2E]">
                    Evening Glow: {addMinutesToClock(todaySunset, -60)} –{' '}
                    {formatClock(todaySunset)}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/60 p-4 flex items-start gap-3">
                <Moon className="w-5 h-5 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs space-y-1">
                  <p className="font-semibold text-[#1A1D1B]">
                    Tonight’s Stargazing Clarity:{' '}
                    <span className="text-[#1C3B2E]">{stargazingLabel}</span>
                  </p>
                  <p className="text-[#4C524E] leading-relaxed">{dressTip}</p>
                </div>
              </div>
            </div>
          </div>

          {/* 7-Day Forecast */}
          {daily?.time && daily.time.length > 0 && (
            <div className="rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                  7-Day Jawai Forecast
                </h3>
                <span className="text-xs text-[#4C524E] inline-flex items-center gap-1">
                  <Cloud className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Local Time · IST (UTC+5:30)</span>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {daily.time.slice(0, 7).map((dayStr, i) => (
                  <div
                    key={dayStr}
                    className={`rounded-xl border p-3.5 space-y-2 ${
                      i === 0
                        ? 'border-[#1C3B2E] bg-[#E8EFEA]/50'
                        : 'border-[#DDD6C9] bg-[#F7F4EE]/60'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#1A1D1B]">
                      {i === 0 ? 'Today' : formatShortDay(dayStr)}
                    </p>
                    <p className="text-xs text-[#4C524E] min-h-[2.25rem] leading-snug">
                      {describeWeatherCode(daily.weather_code?.[i])}
                    </p>
                    <div className="flex items-baseline justify-between pt-1 border-t border-[#DDD6C9]/80 tabular-nums">
                      <span className="text-base font-semibold text-[#1A1D1B]">
                        {formatTemp(daily.temperature_2m_max?.[i], unit)}
                      </span>
                      <span className="text-xs text-[#4C524E]">
                        {formatTemp(daily.temperature_2m_min?.[i], unit)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
