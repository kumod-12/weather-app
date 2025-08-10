(cd "$(git rev-parse --show-toplevel)" && git apply --3way <<'EOF' 
  diff --git a//dev/null b/components/Chatbot.jsx
  index 0000000000000000000000000000000000000000..34df6afafbb554b46360711cdece4e613b66f97f 100644
  --- a//dev/null
  +++ b/components/Chatbot.jsx
  @@ -0,0 +1,44 @@
  +"use client";
  +import { useState } from "react";
  +
  +export default function Chatbot() {
  +  const [question, setQuestion] = useState("");
  +  const [answer, setAnswer] = useState("");
  +
  +  const ask = async e => {
  +    e.preventDefault();
  +    if (!question.trim()) return;
  +    setAnswer("Thinking...");
  +    try {
  +      const res = await fetch(`/api/chat?q=${encodeURIComponent(question)}`);
  +      const json = await res.json();
  +      if (json.error) throw new Error(json.error);
  +      setAnswer(json.answer);
  +    } catch (err) {
  +      setAnswer(`Error: ${err.message}`);
  +    }
  +  };
  +
  +  return (
  +    <div style={styles.box}>
  +      <form onSubmit={ask}>
  +        <input
  +          type="text"
  +          value={question}
  +          onChange={e => setQuestion(e.target.value)}
  +          placeholder="Ask about the weather..."
  +          style={styles.input}
  +        />
  +        <button type="submit" style={styles.button}>Ask</button>
  +      </form>
  +      {answer && <p style={styles.answer}>{answer}</p>}
  +    </div>
  +  );
  +}
  +
  +const styles = {
  +  box: { marginTop: 20, maxWidth: 280 },
  +  input: { padding: 6, borderRadius: 6, border: "1px solid #ccc", marginRight: 5, width: "70%" },
  +  button: { padding: "6px 10px", borderRadius: 6, border: "none", background: "#0ea5a0", color: "#fff" },
  +  answer: { marginTop: 8, fontSize: "0.9rem", color: "#555" }
  +};
   
  EOF
  )