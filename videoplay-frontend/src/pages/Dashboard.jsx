
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Video,
  Eye,
  Users,
  ThumbsUp,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  Play,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

function Dashboard() {
  const [stats, setStats] = useState({
    totalVideos: 0,
    totalViews: 0,
    totalSubscribers: 0,
    totalLikes: 0,
  });

  const [videos, setVideos] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalVideos: 0,
  });

  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);

        const [statsResponse, videosResponse] = await Promise.all([
          api.get("/dashboard/stats"),
          api.get(`/dashboard/videos?page=${page}&limit=10`),
        ]);

        setStats(statsResponse.data.data);
        setVideos(videosResponse.data.data.videos);

        setPagination(videosResponse.data.data.pagination);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Failed to load dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [page]);

  const formatNumber = (number = 0) => {
    return new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(number);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const statCards = [
    {
      title: "Total Videos",
      value: stats.totalVideos,
      icon: Video,
    },
    {
      title: "Total Views",
      value: formatNumber(stats.totalViews),
      icon: Eye,
    },
    {
      title: "Subscribers",
      value: formatNumber(stats.totalSubscribers),
      icon: Users,
    },
    {
      title: "Total Likes",
      value: formatNumber(stats.totalLikes),
      icon: ThumbsUp,
    },
  ];

  if (loading && page === 1) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0f0f0f] text-white">
        <LoaderCircle className="mr-2 animate-spin" />
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              Channel Dashboard
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Track your channel performance and manage your videos.
            </p>
          </div>

          <Link
            to="/upload"
            className="flex items-center gap-2 rounded-lg bg-purple-600 px-5 py-3 text-sm font-semibold transition hover:bg-purple-700"
          >
            <Video size={18} />
            Upload Video
          </Link>
        </div>

        {/* Statistics */}
        <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-xl border border-gray-800 bg-[#181818] p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm text-gray-400">
                    {stat.title}
                  </p>

                  <div className="rounded-lg bg-purple-500/10 p-3">
                    <Icon size={21} className="text-purple-400" />
                  </div>
                </div>

                <h2 className="text-3xl font-bold">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Uploaded Videos */}
        <div>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">
                Your Videos
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                {pagination.totalVideos} uploaded videos
              </p>
            </div>
          </div>

          {videos.length === 0 ? (
            <div className="rounded-xl border border-gray-800 bg-[#181818] py-16 text-center">
              <Video
                size={45}
                className="mx-auto mb-4 text-gray-600"
              />

              <h3 className="text-lg font-semibold">
                No videos uploaded yet
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                Start sharing your content with the community.
              </p>

              <Link
                to="/upload"
                className="mt-5 inline-flex rounded-lg bg-purple-600 px-5 py-3 text-sm font-semibold hover:bg-purple-700"
              >
                Upload Your First Video
              </Link>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-gray-800 bg-[#181818]">
              {videos.map((video) => (
                <div
                  key={video._id}
                  className="flex flex-col gap-4 border-b border-gray-800 p-4 last:border-b-0 sm:flex-row sm:items-center"
                >
                  <Link
                    to={`/watch/${video._id}`}
                    className="relative block aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-black sm:w-48"
                  >
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="h-full w-full object-cover"
                    />

                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition hover:opacity-100">
                      <Play size={30} />
                    </div>
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/watch/${video._id}`}
                      className="line-clamp-2 font-semibold hover:text-purple-400"
                    >
                      {video.title}
                    </Link>

                    <p className="mt-2 line-clamp-2 text-sm text-gray-400">
                      {video.description || "No description"}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Eye size={14} />
                        {formatNumber(video.views)} views
                      </span>

                      <span>
                        {formatDate(video.createdAt)}
                      </span>

                      <span
                        className={
                          video.isPublished
                            ? "text-green-400"
                            : "text-yellow-400"
                        }
                      >
                        {video.isPublished ? "Published" : "Unpublished"}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/watch/${video._id}`}
                    className="rounded-lg border border-gray-700 px-4 py-2 text-center text-sm transition hover:border-purple-500 hover:text-purple-400"
                  >
                    View
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              disabled={!pagination.hasPreviousPage || loading}
              onClick={() => setPage((prev) => prev - 1)}
              className="flex items-center gap-1 rounded-lg border border-gray-700 px-4 py-2 text-sm hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <span className="text-sm text-gray-400">
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
              disabled={!pagination.hasNextPage || loading}
              onClick={() => setPage((prev) => prev + 1)}
              className="flex items-center gap-1 rounded-lg border border-gray-700 px-4 py-2 text-sm hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
