import QuestionSection from "./components/questionSection";

function App() {
  return (
    <div className="grid h-screen grid-cols-5 overflow-hidden bg-[#e01f1f] text-zinc-100">
      {/* Sidebar */}
      <aside className="col-span-1 flex min-h-0 flex-col border-r border-zinc-800 bg-zinc-800 p-4">
        <div className="text-sm font-semibold text-zinc-200">History</div>
        <div className="mt-4 flex-1 overflow-y-auto text-sm text-zinc-400">
          {/* Sidebar items go here */}
        </div>
      </aside>

      {/* Main chat panel */}
      <main className="col-span-4 flex min-h-0 flex-col overflow-hidden">
        <QuestionSection />
      </main>
    </div>
  );
}

export default App;