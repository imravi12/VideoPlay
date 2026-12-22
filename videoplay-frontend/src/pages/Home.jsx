import { useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import VideoCard from "../components/VideoCard";

const categories = ["All", "Recently uploaded", "Popular"];

function Home() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const fetchVideos = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/videos");
      const data = response.data?.data;

      const videoList = Array.isArray(data)
        ? data
        : data?.videos || data?.docs || [];

      setVideos(videoList);
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to load videos.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const displayedVideos = useMemo(() => {
    let result = videos.filter((video) =>
      (video.title || "").toLowerCase().includes(search.toLowerCase())
    );

    if (category === "Recently uploaded") {
      result = [...result].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
    }

    if (category === "Popular") {
      result = [...result].sort(
        (a, b) => (b.views || 0) - (a.views || 0)
      );
    }

    return result;
  }, [videos, search, category]);

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      <Header
        onMenuClick={() => setSidebarOpen((previous) => !previous)}
        onSearch={setSearch}
      />

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-h-screen pt-16 md:ml-60">
        <div className="sticky top-16 z-20 flex gap-3 overflow-x-auto border-b border-[#272727] bg-[#0f0f0f] px-4 py-4">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition ${
                category === item
                  ? "bg-white text-black"
                  : "bg-[#272727] hover:bg-[#3f3f3f]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <section className="p-4 sm:p-6">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-xl font-bold">Recommended videos</h1>

            <button
              onClick={fetchVideos}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-[#272727] px-3 py-2 text-sm hover:bg-[#3f3f3f] disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="py-20 text-center text-gray-400">
              Loading videos...
            </div>
          ) : error ? (
            <div className="py-20 text-center">
              <p className="mb-4 text-red-400">{error}</p>
              <button
                onClick={fetchVideos}
                className="rounded-lg bg-white px-5 py-2 text-sm font-semibold text-black"
              >
                Try again
              </button>
            </div>
          ) : displayedVideos.length === 0 ? (
            <div className="py-20 text-center text-gray-400">
              {search
                ? "No videos match your search."
                : "No videos available yet. Upload your first video!"}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {displayedVideos.map((video) => (
                <VideoCard key={video._id} video={video} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Home;
