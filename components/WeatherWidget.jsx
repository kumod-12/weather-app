(cd "$(git rev-parse --show-toplevel)" && git apply --3way <<'EOF' 
  diff --git a/components/WeatherWidget.jsx b/components/WeatherWidget.jsx
  index 72b396a78605b33c27b1a4244db7cc9fc723fee9..363d81c6a5011b1b1216a0f6df16c3188d4b0ae9 100644
  --- a/components/WeatherWidget.jsx
  +++ b/components/WeatherWidget.jsx
  @@ -58,59 +58,132 @@ export default function WeatherWidget({ refreshInterval = 10 }) {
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
  +      {data?.hourly?.length > 0 && (
  +        <div style={{ marginTop: 10 }}>
  +          <h4 style={{ margin: "10px 0 5px" }}>Next Hours</h4>
  +          <div style={styles.hourly}>
  +            {data.hourly.slice(0, 6).map((h, idx) => (
  +              <div key={idx} style={styles.hour}>
  +                  <span style={styles.small}>
  +                    {new Date(h.dt * 1000).getHours()}:00
  +                  </span>
  +                  <img
  +                    src={`https://openweathermap.org/img/wn/${h.weather[0].icon}.png`}
  +                    alt=""
  +                    width={40}
  +                    height={40}
  +                  />
  +                  <span>{Math.round(h.temp)}°C</span>
  +                </div>
  +              ))}
  +            </div>
  +          </div>
  +      )}
  +      {data?.daily?.length > 0 && (
  +        <div style={{ marginTop: 10 }}>
  +          <h4 style={{ margin: "10px 0 5px" }}>7-Day Forecast</h4>
  +          <div>
  +            {data.daily.slice(0, 7).map((d, idx) => (
  +              <div key={idx} style={styles.day}>
  +                  <span style={{ flex: 1 }}>
  +                    {new Date(d.dt * 1000).toLocaleDateString(undefined, { weekday: "short" })}
  +                  </span>
  +                  <img
  +                    src={`https://openweathermap.org/img/wn/${d.weather[0].icon}.png`}
  +                    alt=""
  +                    width={30}
  +                    height={30}
  +                  />
  +                  <span>
  +                    {Math.round(d.temp.min)}°/{Math.round(d.temp.max)}°C
  +                  </span>
  +                </div>
  +              ))}
  +            </div>
  +          </div>
  +      )}
  +      {data?.alerts?.length > 0 && (
  +        <div style={styles.alert}>
  +          <strong>{data.alerts[0].event}</strong>: {data.alerts[0].description}
  +        </div>
  +      )}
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
  +  hourly: { display: "flex", justifyContent: "space-between" },
  +  hour: {
  +    display: "flex",
  +    flexDirection: "column",
  +    alignItems: "center",
  +    fontSize: "0.8rem"
  +  },
  +  day: {
  +    display: "flex",
  +    alignItems: "center",
  +    justifyContent: "space-between",
  +    fontSize: "0.85rem",
  +    color: "#555",
  +    marginTop: 4
  +  },
  +  alert: {
  +    marginTop: 10,
  +    background: "#fee2e2",
  +    color: "#b91c1c",
  +    padding: 8,
  +    borderRadius: 6,
  +    fontSize: "0.8rem",
  +    textAlign: "left"
  +  },
     small: { fontSize: "0.8rem", color: "#777" },
     input: { padding: 6, borderRadius: 6, border: "1px solid #ccc", marginRight: 5 },
     button: { padding: "6px 10px", borderRadius: 6, border: "none", background: "#0ea5a0", color: "#fff" }
   };
   
  EOF
  )