 (cd "$(git rev-parse --show-toplevel)" && git apply --3way <<'EOF' 
diff --git a//dev/null b/pages/index.js
index 0000000000000000000000000000000000000000..89ae85b1c5ce6da475614beef1a515b58ac47fcb 100644
--- a//dev/null
+++ b/pages/index.js
@@ -0,0 +1,11 @@
+import WeatherWidget from "../components/WeatherWidget";
+import Chatbot from "../components/Chatbot";
+
+export default function Home() {
+  return (
+    <div style={{ padding: 20 }}>
+      <WeatherWidget />
+      <Chatbot />
+    </div>
+  );
+}
 
EOF
)