import { useState } from "react";

const API_KEY = ""; // local testing only
const MODEL = "gemini-3.5-flash-lite";
const URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:streamGenerateContent?alt=sse`;

export default function Chat() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const updateLast = (fn) =>
    setMessages((prev) => {
      const next = [...prev];
      next[next.length - 1] = fn(next[next.length - 1]);
      return next;
    });

  const ask = async () => {
    if (!input.trim() || loading) return;

    const history = [...messages, { role: "user", content: input }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": API_KEY,
        },
        body: JSON.stringify({
          // Gemini calls the AI role "model", not "assistant"
          contents: history.map((m) => ({
            role: m.role === "user" ? "user" : "model",
            parts: [{ text: m.content }],
          })),
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        updateLast((m) => ({ ...m, content: `Error: ${err.error?.message}` }));
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      console.log(reader.read());
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        console.log("dsdsd", done);

        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop();
        console.log("lll", lines);

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const token = JSON.parse(line.slice(6)).candidates?.[0]?.content
            ?.parts?.[0]?.text;
          console.log("token", token);

          if (token) updateLast((m) => ({ ...m, content: m.content + token }));
        }
      }
    } catch (e) {
      updateLast((m) => ({ ...m, content: `Error: ${e.message}` }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {messages.map((m, i) => (
        <p key={i} style={{ whiteSpace: "pre-wrap" }}>
          <b>{m.role === "user" ? "You" : "AI"}:</b> {m.content}
        </p>
      ))}

      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && ask()}
      />
      <button onClick={ask} disabled={loading}>
        Send
      </button>
    </div>
  );
}
