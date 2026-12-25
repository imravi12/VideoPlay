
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
    const searchTerm = search.trim().toLowerCase();

    let result = videos.filter((video) => {
      const title = video.title || "";
      const channelName = video.owner?.fullName || "";
      const username = video.owner?.username || "";

      return (
        title.toLowerCase().includes(searchTerm) ||
        channelName.toLowerCase().includes(searchTerm) ||
        username.toLowerCase().includes(searchTerm)
      );
    });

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
    <div className="min-h-screen overflow-x-hidden bg-[#0f0f0f] text-white">
      <Header
        onMenuClick={() => setSidebarOpen((previous) => !previous)}
        onSearch={setSearch}
      />

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-h-screen pt-16 md:ml-60">
        {/* Category filters */}
        <div className="sticky top-16 z-20 border-b border-[#272727] bg-[#0f0f0f]">
          <div className="flex gap-2 overflow-x-auto px-3 py-3 sm:gap-3 sm:px-5 sm:py-4">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition sm:px-4 sm:text-sm ${
                  category === item
                    ? "bg-white text-black"
                    : "bg-[#272727] hover:bg-[#3f3f3f]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <section className="px-3 py-5 sm:px-5 sm:py-6 lg:px-7">
          {/* Heading */}
          <div className="mb-5 flex items-center justify-between gap-3 sm:mb-7">
            <div className="min-w-0">
              <h1 className="text-lg font-bold sm:text-xl">
                Recommended videos
              </h1>
              {!loading && !error && (
                <p className="mt-1 text-xs text-gray-400 sm:text-sm">
                  {displayedVideos.length} videos
                </p>
              )}
            </div>

            <button
              onClick={fetchVideos}
              disabled={loading}
              className="flex shrink-0 items-center gap-2 rounded-lg bg-[#272727] px-3 py-2 text-xs transition hover:bg-[#3f3f3f] disabled:opacity-50 sm:text-sm"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              <span>Refresh</span>
            </button>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="grid grid-cols-1 gap-6 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="aspect-video rounded-xl bg-[#272727]" />
                  <div className="mt-3 h-4 w-3/4 rounded bg-[#272727]" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-[#272727]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="py-16 text-center sm:py-20">
              <p className="mb-4 text-sm text-red-400">{error}</p>
              <button
                onClick={fetchVideos}
                className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-gray-200"
              >
                Try again
              </button>
            </div>
          ) : displayedVideos.length === 0 ? (
            <div className="py-16 text-center sm:py-20">
              <p className="text-sm text-gray-400">
                {search
                  ? "No videos match your search."
                  : "No videos available yet. Upload your first video!"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-5 gap-y-7 min-[480px]:grid-cols-2 sm:gap-y-9 lg:grid-cols-3 xl:grid-cols-4">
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
