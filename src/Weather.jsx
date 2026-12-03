import { useState } from "react";
import "./Weather.css";

const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;

function Weather({ onWeatherData }) {
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSearch(event) {
    event.preventDefault();
    const query = city.trim();

    if (!query) {
      setError("Enter a city or location to search.");
      return;
    }

    if (!apiKey) {
      setError("Weather API key is missing. Add VITE_OPENWEATHER_API_KEY to .env.local.");
      return;
    }

    setLoading(true);
    setError("");
    onWeatherData(null);

    try {
      const params = new URLSearchParams({
        q: query,
        appid: apiKey,
        units: "metric",
      });
      const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?${params}`);
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("We couldn't find that location. Check the spelling and try again.");
        }
        if (response.status === 401) {
          throw new Error("The weather API key was rejected. Check that it is active and correct.");
        }
        throw new Error(data.message || "Weather is unavailable right now. Please try again.");
      }

      onWeatherData(data);
    } catch (fetchError) {
      setError(fetchError instanceof TypeError
        ? "Couldn't connect to the weather service. Check your internet connection and try again."
        : fetchError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form className="weather-search-panel" onSubmit={handleSearch}>
        <label className="weather-search-label" htmlFor="city-search">CITY OR LOCATION</label>
        <div className="weather-search-row">
          <div className="weather-search-box">
            <span className="weather-search-icon" aria-hidden="true">⌕</span>
            <input
              className="search"
              id="city-search"
              type="search"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="Try “Lisbon, Portugal”"
              autoComplete="off"
              required
            />
          </div>
          <button className="weather-search-button" type="submit" disabled={loading}>
            <span>{loading ? "Finding weather…" : "Find weather"}</span>
            {!loading && <span aria-hidden="true">↗</span>}
          </button>
        </div>
      </form>

      {error && <p className="weather-error" role="alert">{error}</p>}
    </>
  );
}

export default Weather;
