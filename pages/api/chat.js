 (cd "$(git rev-parse --show-toplevel)" && git apply --3way <<'EOF' 
diff --git a//dev/null b/pages/api/chat.js
index 0000000000000000000000000000000000000000..ee0113317e1ddb0aaa2d95d0b983ed3e92145256 100644
--- a//dev/null
+++ b/pages/api/chat.js
@@ -0,0 +1,40 @@
+export default async function handler(req, res) {
+  const { q } = req.query;
+  if (!q) return res.status(400).json({ error: "Missing question" });
+
+  const lower = q.toLowerCase();
+  const cityMatch = lower.match(/in ([a-zA-Z\s]+)(\?|$)/);
+  const city = cityMatch ? cityMatch[1].trim() : undefined;
+  const when = lower.includes("tomorrow") ? "tomorrow" : "today";
+  const base = `http://${req.headers.host}`;
+  const weatherRes = await fetch(`${base}/api/weather${city ? `?city=${encodeURIComponent(city)}` : ""}`);
+  const data = await weatherRes.json();
+  if (data.error) return res.status(200).json({ answer: `Sorry, ${data.error}` });
+
+  let answer = "";
+
+  if (lower.includes("rain")) {
+    let willRain = false;
+    if (when === "tomorrow" && data.daily?.[1]) {
+      willRain = data.daily[1].pop > 0.5;
+    } else if (data.hourly) {
+      willRain = data.hourly.slice(0, 12).some(h => h.pop > 0.5);
+    }
+    answer = willRain
+      ? `Yes, it looks like it might rain ${when} in ${data.location}.`
+      : `No rain expected ${when} in ${data.location}.`;
+  } else if (lower.includes("weather")) {
+    if (when === "tomorrow" && data.daily?.[1]) {
+      const d = data.daily[1];
+      answer = `Tomorrow in ${data.location} will be ${d.weather[0].description} with a high of ${Math.round(d.temp.max)}°C and a low of ${Math.round(d.temp.min)}°C.`;
+    } else if (data.weather) {
+      answer = `Currently in ${data.location} it's ${data.weather.weather[0].description} and ${Math.round(data.weather.main.temp)}°C.`;
+    } else {
+      answer = "I couldn't retrieve the weather.";
+    }
+  } else {
+    answer = "Try asking about the weather or rain, e.g. 'Will it rain today?'";
+  }
+
+  res.status(200).json({ answer });
+}
 
EOF
)