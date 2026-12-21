function App() {
  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      <header className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <h1 className="text-2xl font-bold text-red-500">
          VideoPlay
        </h1>

        <span className="text-sm text-gray-400">
          Video Streaming Platform
        </span>
      </header>

      <main className="flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
        <h2 className="text-4xl font-bold">
          Welcome to VideoPlay
        </h2>

        <p className="mt-4 text-gray-400">
          Your video streaming platform is taking shape.
        </p>

        <div className="mt-8 rounded-xl border border-white/10 bg-[#181818] p-6">
          <p className="text-lg font-semibold text-red-500">
            Frontend Foundation Ready
          </p>

          <p className="mt-2 text-sm text-gray-400">
            React + Redux + Axios + Tailwind CSS
          </p>
        </div>
      </main>
    </div>
  );
}

export default App;