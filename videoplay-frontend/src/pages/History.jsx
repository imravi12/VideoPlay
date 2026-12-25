
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  History as HistoryIcon,
  RefreshCw,
  Clock,
  Play,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

function History() {
  const [videos, setVideos] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);
      const response = await api.get("/users/watch-history");
      setVideos(response.data.data || []);
    } catch (err) {
      setError(true);
      toast.error(err.response?.data?.message || "Failed to load watch history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const filteredVideos = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return videos;

    return videos.filter((video) => {
      const title = video.title?.toLowerCase() || "";
      const channel = video.owner?.fullName?.toLowerCase() ||
        video.owner?.username?.toLowerCase() || "";
      return title.includes(query) || channel.includes(query);
    });
  }, [videos, search]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-gray-950 px-3 py-5 text-white sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <HistoryIcon size={25} className="shrink-0 text-red-500 sm:size-7" />
              <h1 className="text-2xl font-bold sm:text-3xl">Watch History</h1>
            </div>
            <p className="text-xs text-gray-400 sm:text-sm">
              Videos you've watched recently.
            </p>
          </div>

          <button
            onClick={fetchHistory}
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gray-800 px-4 py-2.5 text-sm hover:bg-gray-700 disabled:opacity-50 sm:w-auto"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {!loading && !error && videos.length > 0 && (
          <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search videos or channels..."
                className="w-full rounded-lg border border-gray-800 bg-gray-900 py-3 pl-10 pr-4 text-sm outline-none focus:border-red-500"
              />
            </div>
            <p className="text-xs text-gray-400 sm:text-sm">
              {filteredVideos.length} of {videos.length} videos
            </p>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="flex animate-pulse gap-3 rounded-xl bg-gray-900 p-3 sm:gap-4">
                <div className="aspect-video w-32 shrink-0 rounded-lg bg-gray-800 sm:w-56" />
                <div className="min-w-0 flex-1 space-y-3 py-2">
                  <div className="h-4 w-3/4 rounded bg-gray-800" />
                  <div className="h-3 w-1/2 rounded bg-gray-800" />
                  <div className="h-3 w-1/3 rounded bg-gray-800" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-gray-800 bg-gray-900 p-8 text-center sm:p-10">
            <p className="mb-4 text-sm text-gray-400">Unable to load your watch history.</p>
            <button onClick={fetchHistory} className="rounded-lg bg-red-600 px-5 py-2 hover:bg-red-700">
              Try Again
            </button>
          </div>
        ) : videos.length === 0 ? (
          <div className="rounded-xl border border-gray-800 bg-gray-900 px-4 py-14 text-center sm:py-16">
            <Clock size={44} className="mx-auto mb-4 text-gray-600" />
            <h2 className="mb-2 text-lg font-semibold sm:text-xl">Your watch history is empty</h2>
            <p className="mb-6 text-sm text-gray-400">Videos you watch will appear here.</p>
            <Link to="/" className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm hover:bg-red-700">
              <Play size={17} /> Explore Videos
            </Link>
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="rounded-xl border border-gray-800 bg-gray-900 p-8 text-center sm:p-10">
            <Search size={34} className="mx-auto mb-3 text-gray-600" />
            <p className="break-words text-sm text-gray-400">
              No watched videos match "{search}".
            </p>
            <button onClick={() => setSearch("")} className="mt-4 text-sm text-red-400 hover:underline">
              Clear Search
            </button>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {filteredVideos.map((video) => (
              <div
                key={video._id}
                className="flex min-w-0 flex-col gap-3 rounded-xl border border-gray-800 bg-gray-900 p-3 transition hover:border-gray-700 min-[480px]:flex-row min-[480px]:gap-4"
              >
                <Link to={`/watch/${video._id}`} className="relative block w-full shrink-0 min-[480px]:w-40 sm:w-56">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="aspect-video w-full rounded-lg object-cover"
                  />
                  <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 text-xs">
                    <Play size={12} className="inline" /> Watch
                  </span>
                </Link>

                <div className="min-w-0 flex-1">
                  <Link to={`/watch/${video._id}`} className="line-clamp-2 text-sm font-semibold hover:text-red-400 sm:text-base">
                    {video.title}
                  </Link>

                  {video.owner && (
                    <Link
                      to={`/channel/${video.owner.username}`}
                      className="mt-2 inline-block text-xs text-gray-400 hover:text-white sm:text-sm"
                    >
                      {video.owner.fullName || video.owner.username}
                    </Link>
                  )}

                  <p className="mt-2 line-clamp-2 text-xs text-gray-500 sm:text-sm">
                    {video.description}
                  </p>
                  <p className="mt-3 text-xs text-gray-500">
                    {Number(video.views || 0).toLocaleString()} views
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default History;
