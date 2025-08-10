export default async function handler(req, res) {
  const { lat, lon, city } = req.query;

  const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
  const GEOCODE_PROVIDER = process.env.GEOCODE_PROVIDER || "nominatim"; // google | opencage | nominatim
  const GEOCODE_API_KEY = process.env.GEOCODE_API_KEY || "";
  const NOMINATIM_EMAIL = process.env.NOMINATIM_EMAIL || "";

  try {
    let coords = { lat: null, lon: null };

    if (city) {
      const geoResp = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${OPENWEATHER_API_KEY}`);
      const geoData = await geoResp.json();
      if (geoData.length === 0) throw new Error("City not found");
      coords.lat = geoData[0].lat;
      coords.lon = geoData[0].lon;
    } else if (lat && lon) {
      coords = { lat, lon };
    } else {
      const ipResp = await fetch("https://ipapi.co/json/");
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

    res.status(200).json({
      location: locationName || weather.name,
      coords,
      weather
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}