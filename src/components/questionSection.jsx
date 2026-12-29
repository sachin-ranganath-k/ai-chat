import { useEffect, useRef, useState } from "react";

const API_KEY = ""; // local testing only
const MODEL = "gemini-3.5-flash-lite";
const URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:streamGenerateContent?alt=sse`;

export default function Chat() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView();
  }, [messages]);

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
    <div className="flex h-screen w-screen overflow-hidden bg-[#121212] text-neutral-100">
      {/* Sidebar */}
      <aside className="flex w-64 shrink-0 flex-col bg-[#212121] p-4">
        <div className="text-xs font-medium text-neutral-200">History</div>
      </aside>

      {/* Main chat area */}
      <main className="flex min-w-0 flex-1 flex-col bg-[#121212]">
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
            {messages.map((m, i) =>
              m.role === "user" ? (
                <div
                  key={i}
                  className="max-w-[80%] self-end whitespace-pre-wrap rounded-xl bg-[#2a2a2a] px-3.5 py-2 text-sm text-neutral-100"
                >
                  {m.content}
                </div>
              ) : (
                <div
                  key={i}
                  className="w-full whitespace-pre-wrap rounded-xl border border-[#2a2a2a] bg-[#181818] px-4 py-3 text-sm leading-relaxed text-neutral-200"
                >
                  {m.content}
                </div>
              )
            )}
          </div>
          <div ref={bottomRef} />
        </div>

        {/* Bottom input bar */}
        <footer className="border-t border-[#222222] bg-[#121212] px-6 py-4">
          <div className="mx-auto flex w-full max-w-2xl items-center gap-2 rounded-xl border border-[#2f2f2f] bg-[#181818] px-3 py-1.5 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/40">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && ask()}
              placeholder="Ask me anything..."
              className="flex-1 bg-transparent px-1 py-1.5 text-sm text-neutral-100 placeholder-neutral-400 outline-none"
            />
            <button
              onClick={ask}
              disabled={loading}
              className="shrink-0 rounded-lg bg-[#2e5a88] px-4 py-1.5 text-xs font-medium text-neutral-100 transition hover:bg-[#386ca3] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Ask me
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}