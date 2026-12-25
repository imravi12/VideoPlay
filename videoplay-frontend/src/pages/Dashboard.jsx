
import { useCallback, useEffect, useState } from "react";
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
  Edit,
  Trash2,
  X,
  Save,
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
  const [editingVideo, setEditingVideo] = useState(null);

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
  });

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);

      const [statsResponse, videosResponse] = await Promise.all([
        api.get("/dashboard/stats"),
        api.get(`/dashboard/videos?page=${page}&limit=10`),
      ]);

      setStats(statsResponse.data.data);
      setVideos(videosResponse.data.data.videos || []);
      setPagination(videosResponse.data.data.pagination);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const formatNumber = (number = 0) =>
    new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(number);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const openEditModal = (video) => {
    setEditingVideo(video);
    setEditForm({
      title: video.title || "",
      description: video.description || "",
    });
    setVideoFile(null);
    setThumbnail(null);
  };

  const closeEditModal = () => {
    if (saving) return;

    setEditingVideo(null);
    setEditForm({ title: "", description: "" });
    setVideoFile(null);
    setThumbnail(null);
  };

  const handleUpdateVideo = async (e) => {
    e.preventDefault();

    if (!editForm.title.trim()) {
      toast.error("Video title is required");
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();
      formData.append("title", editForm.title.trim());
      formData.append("description", editForm.description.trim());

      if (videoFile) {
        formData.append("videoFile", videoFile);
      }

      if (thumbnail) {
        formData.append("thumbnail", thumbnail);
      }

      const response = await api.patch(
        `/videos/${editingVideo._id}`,
        formData
      );

      const updatedVideo = response.data.data.video;

      setVideos((prev) =>
        prev.map((video) =>
          video._id === editingVideo._id
            ? { ...video, ...updatedVideo }
            : video
        )
      );

      setEditingVideo(null);
      setEditForm({ title: "", description: "" });
      setVideoFile(null);
      setThumbnail(null);

      toast.success("Video updated successfully");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update video"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVideo = async (video) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${video.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(video._id);

      await api.delete(`/videos/${video._id}`);

      toast.success("Video deleted successfully");

      if (videos.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchDashboard();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete video"
      );
    } finally {
      setDeletingId(null);
    }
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
    <div className="min-h-screen w-full overflow-x-hidden bg-[#0f0f0f] px-3 py-5 text-white sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Dashboard Header */}
        <div className="mb-7 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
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
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-purple-600 px-5 py-3 text-sm font-semibold transition hover:bg-purple-700 sm:w-fit"
          >
            <Video size={18} />
            Upload Video
          </Link>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-2 gap-3 sm:mb-10 sm:gap-4 lg:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="min-w-0 rounded-xl border border-gray-800 bg-[#181818] p-3 sm:p-5"
              >
                <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
                  <p className="text-xs text-gray-400 sm:text-sm">
                    {stat.title}
                  </p>

                  <div className="shrink-0 rounded-lg bg-purple-500/10 p-2 sm:p-3">
                    <Icon
                      size={18}
                      className="text-purple-400 sm:h-[21px] sm:w-[21px]"
                    />
                  </div>
                </div>

                <h2 className="break-words text-2xl font-bold sm:text-3xl">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Uploaded Videos */}
        <section>
          <div className="mb-5">
            <h2 className="text-lg font-bold sm:text-xl">
              Your Videos
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              {pagination.totalVideos || 0} uploaded videos
            </p>
          </div>

          {videos.length === 0 ? (
            <div className="rounded-xl border border-gray-800 bg-[#181818] px-4 py-14 text-center sm:py-16">
              <Video
                size={42}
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
                className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-purple-600 px-5 py-3 text-sm font-semibold hover:bg-purple-700"
              >
                Upload Your First Video
              </Link>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-gray-800 bg-[#181818]">
              {videos.map((video) => (
                <div
                  key={video._id}
                  className="flex flex-col gap-3 border-b border-gray-800 p-3 last:border-b-0 sm:gap-4 sm:p-4 md:flex-row md:items-center"
                >
                  <Link
                    to={`/watch/${video._id}`}
                    className="group relative block aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-black md:w-44 lg:w-48"
                  >
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />

                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover:opacity-100">
                      <Play size={30} />
                    </div>
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/watch/${video._id}`}
                      className="line-clamp-2 text-sm font-semibold hover:text-purple-400 sm:text-base"
                    >
                      {video.title}
                    </Link>

                    <p className="mt-2 line-clamp-2 text-xs text-gray-400 sm:text-sm">
                      {video.description || "No description"}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Eye size={14} />
                        {formatNumber(video.views)} views
                      </span>

                      <span>{formatDate(video.createdAt)}</span>

                      <span
                        className={
                          video.isPublished
                            ? "text-green-400"
                            : "text-yellow-400"
                        }
                      >
                        {video.isPublished
                          ? "Published"
                          : "Unpublished"}
                      </span>
                    </div>
                  </div>

                  {/* Video Actions */}
                  <div className="grid grid-cols-3 gap-2 md:flex md:shrink-0 md:flex-wrap">
                    <Link
                      to={`/watch/${video._id}`}
                      className="inline-flex min-h-10 items-center justify-center rounded-lg border border-gray-700 px-2 py-2 text-xs transition hover:border-purple-500 hover:text-purple-400 sm:px-3 sm:text-sm"
                    >
                      <Play size={14} className="mr-1 sm:mr-2" />
                      View
                    </Link>

                    <button
                      type="button"
                      onClick={() => openEditModal(video)}
                      className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-gray-700 px-2 py-2 text-xs transition hover:border-blue-500 hover:text-blue-400 sm:gap-2 sm:px-3 sm:text-sm"
                    >
                      <Edit size={14} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteVideo(video)}
                      disabled={deletingId === video._id}
                      className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-gray-700 px-2 py-2 text-xs transition hover:border-red-500 hover:text-red-400 disabled:opacity-50 sm:gap-2 sm:px-3 sm:text-sm"
                    >
                      {deletingId === video._id ? (
                        <LoaderCircle
                          size={14}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={14} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              disabled={!pagination.hasPreviousPage || loading}
              onClick={() => setPage((prev) => prev - 1)}
              className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-gray-700 px-3 py-2 text-xs hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40 sm:px-4 sm:text-sm"
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <span className="text-xs text-gray-400 sm:text-sm">
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
              disabled={!pagination.hasNextPage || loading}
              onClick={() => setPage((prev) => prev + 1)}
              className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-gray-700 px-3 py-2 text-xs hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40 sm:px-4 sm:text-sm"
            >
              Next
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </div>

      {/* Edit Video Modal */}
      {editingVideo && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/75 p-3 sm:items-center sm:p-5">
          <div className="my-auto w-full max-w-lg rounded-xl border border-gray-800 bg-[#181818] p-4 sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold sm:text-xl">
                Edit Video
              </h2>

              <button
                type="button"
                onClick={closeEditModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 hover:text-white disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateVideo} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Video Title
                </label>

                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  maxLength={100}
                  required
                  className="min-h-11 w-full rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 text-sm outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Description
                </label>

                <textarea
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  rows={4}
                  maxLength={2000}
                  className="w-full resize-y rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 text-sm outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Replace Video File (Optional)
                </label>

                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) =>
                    setVideoFile(e.target.files?.[0] || null)
                  }
                  className="w-full min-w-0 rounded-lg border border-gray-700 bg-gray-900 p-3 text-xs text-gray-300 sm:text-sm"
                />

                {videoFile && (
                  <p className="mt-2 break-all text-xs text-green-400">
                    Selected: {videoFile.name}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Replace Thumbnail (Optional)
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setThumbnail(e.target.files?.[0] || null)
                  }
                  className="w-full min-w-0 rounded-lg border border-gray-700 bg-gray-900 p-3 text-xs text-gray-300 sm:text-sm"
                />

                {thumbnail && (
                  <p className="mt-2 break-all text-xs text-green-400">
                    Selected: {thumbnail.name}
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-gray-800 pt-4 sm:flex-row sm:justify-end sm:gap-3">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={saving}
                  className="min-h-11 rounded-lg border border-gray-700 px-4 py-2.5 text-sm hover:bg-gray-800 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold hover:bg-purple-700 disabled:opacity-50"
                >
                  {saving ? (
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={16} />
                  )}
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
