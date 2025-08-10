 (cd "$(git rev-parse --show-toplevel)" && git apply --3way <<'EOF' 
diff --git a/pages/api/weather.js b/pages/api/weather.js
index 4bc08f70dd1a08686cc766dd93736df3f4fca7b5..b5ea876edcabd519589cb7d0a7f70053fcbeb735 100644
--- a/pages/api/weather.js
+++ b/pages/api/weather.js
@@ -22,34 +22,40 @@ export default async function handler(req, res) {
       const ipData = await ipResp.json();
       coords.lat = ipData.latitude;
       coords.lon = ipData.longitude;
     }
 
     let locationName = "";
     if (GEOCODE_PROVIDER === "google" && GEOCODE_API_KEY) {
       const geoUrl = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${coords.lat},${coords.lon}&key=${GEOCODE_API_KEY}`;
       const g = await fetch(geoUrl).then(r => r.json());
       const comp = g.results?.[0]?.address_components || [];
       locationName = comp.find(c => c.types.includes("locality"))?.long_name || comp.find(c => c.types.includes("administrative_area_level_2"))?.long_name || "";
     } else if (GEOCODE_PROVIDER === "opencage" && GEOCODE_API_KEY) {
       const ocUrl = `https://api.opencagedata.com/geocode/v1/json?q=${coords.lat}+${coords.lon}&key=${GEOCODE_API_KEY}&no_annotations=1`;
       const oc = await fetch(ocUrl).then(r => r.json());
       locationName = oc.results?.[0]?.components?.city || oc.results?.[0]?.components?.town || "";
     } else {
       const emailParam = NOMINATIM_EMAIL ? `&email=${encodeURIComponent(NOMINATIM_EMAIL)}` : "";
       const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.lat}&lon=${coords.lon}${emailParam}`;
       const nom = await fetch(nomUrl).then(r => r.json());
       locationName = nom.address?.city || nom.address?.town || nom.address?.village || "";
     }
 
     const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${coords.lat}&lon=${coords.lon}&units=metric&appid=${OPENWEATHER_API_KEY}`;
     const weather = await fetch(weatherUrl).then(r => r.json());
 
+    const oneCallUrl = `https://api.openweathermap.org/data/2.5/onecall?lat=${coords.lat}&lon=${coords.lon}&units=metric&exclude=minutely&appid=${OPENWEATHER_API_KEY}`;
+    const onecall = await fetch(oneCallUrl).then(r => r.json());
+
     res.status(200).json({
       location: locationName || weather.name,
       coords,
-      weather
+      weather,
+      hourly: onecall.hourly ? onecall.hourly.slice(0, 12) : [],
+      daily: onecall.daily ? onecall.daily.slice(0, 7) : [],
+      alerts: onecall.alerts || []
     });
   } catch (error) {
     res.status(500).json({ error: error.message });
   }
 }
 
EOF
)