"use client";
import { useState, useEffect } from "react";

export default function WeatherWidget({ refreshInterval = 10 }) {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("Loading...");
  const [manualCity, setManualCity] = useState("");

  const fetchWeather = async (params = {}) => {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await fetch(`/api/weather?${query}`);
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setData(json);
      setStatus(`Updated at ${new Date().toLocaleTimeString()}`);
    } catch (e) {
      setStatus(`Error: ${e.message}`);
    }
  };

  const detectLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        pos => fetchWeather({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
        () => {
          setStatus("Using IP-based location...");
          fetchWeather();
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      setStatus("Geolocation not supported — using IP");
      fetchWeather();
    }
  };

  const handleSearch = e => {
    e.preventDefault();
    if (manualCity.trim()) {
      setStatus(`Fetching weather for ${manualCity}...`);
      fetchWeather({ city: manualCity });
    }
  };

  useEffect(() => {
    detectLocation();
    if (refreshInterval > 0) {
      const id = setInterval(() => {
        if (data?.coords) {
          fetchWeather(data.coords);
        } else {
          detectLocation();
        }
      }, refreshInterval * 60 * 1000);
      return () => clearInterval(id);
    }
  }, []);

  return (
    <div style={styles.card}>
      <h3 style={{ margin: 0 }}>{data?.location || "Weather"}</h3>
      <p style={styles.small}>{status}</p>
      {data?.weather && (
        <>
          <img
            src={`https://openweathermap.org/img/wn/${data.weather.weather[0].icon}@2x.png`}
            alt=""
            width={80}
            height={80}
          />
          <h2 style={{ margin: "5px 0" }}>
            {Math.round(data.weather.main.temp)}°C
          </h2>
          <p style={styles.small}>{data.weather.weather[0].description}</p>
          <div style={styles.details}>
            <span>Feels: {Math.round(data.weather.main.feels_like)}°C</span>
            <span>💧 {data.weather.main.humidity}%</span>
            <span>💨 {data.weather.wind.speed} m/s</span>
          </div>
        </>
      )}
      <form onSubmit={handleSearch} style={{ marginTop: 10 }}>
        <input
          type="text"
          placeholder="Enter city..."
          value={manualCity}
          onChange={e => setManualCity(e.target.value)}
          style={styles.input}
        />
        <button type="submit" style={styles.button}>Search</button>
      </form>
    </div>
  );
}

const styles = {
  card: {
    background: "#fff",
    borderRadius: 12,
    padding: 16,
    textAlign: "center",
    maxWidth: 280,
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
  },
  details: {
    display: "flex",
    justifyContent: "space-around",
    fontSize: "0.85rem",
    color: "#555",
    marginTop: 8
  },
  small: { fontSize: "0.8rem", color: "#777" },
  input: { padding: 6, borderRadius: 6, border: "1px solid #ccc", marginRight: 5 },
  button: { padding: "6px 10px", borderRadius: 6, border: "none", background: "#0ea5a0", color: "#fff" }
};