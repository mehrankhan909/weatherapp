import { useState, useEffect } from "react";
import { getWeatherByCity, getWeatherByCoords } from "../utils/weatherApi";

const IMG_URL = "https://openweathermap.org/img/wn/";

// Capitalize first letter
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export default function WeatherApp() {
  const [city, setCity] = useState("Lahore");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch weather by city
  const fetchWeather = async (cityName) => {
    try {
      setLoading(true);
      setError(null);
      const data = await getWeatherByCity(cityName);
      setWeather(data);
    } catch (err) {
      setError("City not found...");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount + whenever city changes
  useEffect(() => {
    if (city) {
      fetchWeather(city);
    }
  }, [city]);

  // Track user location
  const trackLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          setLoading(true);
          const data = await getWeatherByCoords(latitude, longitude);
          setWeather(data);
          setCity(data.name);
        } catch {
          setError("Unable to fetch location weather");
        } finally {
          setLoading(false);
        }
      });
    } else {
      alert("Geolocation not supported by this browser.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-900 to-blue-700 p-4">
      {/* Container */}
      <div className="w-[90%] max-w-md bg-white/10 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/20">
        <h1 className="text-3xl font-bold text-center text-white mb-6 tracking-wide">
          Weather Dashboard
        </h1>

        {/* Input + Search */}
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchWeather(city)}
            placeholder="Enter your city name..."
            className="flex-1 px-4 py-2 rounded-lg text-black focus:outline-none border border-gray-300"
          />
          <button
            onClick={() => fetchWeather(city)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition"
          >
            🔍
          </button>
        </div>

        <button
          onClick={trackLocation}
          className="w-full py-2 bg-gray-800 text-white rounded-md mb-6 hover:bg-gray-700 transition"
        >
          📍 Track My Location
        </button>

        {/* Error Message */}
        {error && <p className="text-red-400 text-center mb-4">⚠️ {error}</p>}

        {/* Weather Data */}
        {loading ? (
          <p className="text-center text-white">Loading...</p>
        ) : (
          weather && (
            <div className="text-center text-white">
              <img
                src={`${IMG_URL}${weather.weather[0].icon}@2x.png`}
                alt="Weather Icon"
                className="mx-auto drop-shadow-lg"
              />
              <h1 className="text-5xl font-extrabold mb-2">
                {Math.round(weather.main.temp)}°C
              </h1>
              <h2 className="text-2xl font-medium mb-2">{weather.name}</h2>
              <p className="text-lg italic mb-6">
                {capitalize(weather.weather[0].description)}
              </p>

              <div className="grid grid-cols-2 gap-6">
                {/* Humidity */}
                <div className="flex flex-col items-center bg-white/20 rounded-xl p-4 shadow-md">
                  <img src="/image/humidity.png" alt="humidity" width="30" />
                  <p className="text-xl font-semibold mt-3">
                    {capitalize("humidity")}: {weather.main.humidity}%
                  </p>
                </div>

                {/* Wind */}
                <div className="flex flex-col items-center bg-white/20 rounded-xl p-4 shadow-md">
                  <img src="/image/wind.png" alt="wind" width="30" />
                  <p className="text-xl font-semibold mt-3">
                    {capitalize("wind")}: {weather.wind.speed} km/h
                  </p>
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
