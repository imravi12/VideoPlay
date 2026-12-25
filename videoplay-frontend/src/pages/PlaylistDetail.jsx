
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  Edit,
  Trash2,
  X,
  Save,
  ListVideo,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

function PlaylistDetail() {
  const { playlistId } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const userId = user?._id || user?.id;
  const ownerId =
    typeof playlist?.owner === "object"
      ? playlist.owner?._id
      : playlist?.owner;

  const isOwner =
    userId && ownerId && String(userId) === String(ownerId);

  const fetchPlaylist = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/playlist/${playlistId}`);
      const data = response.data.data;

      setPlaylist(data);
      setName(data.name || "");
      setDescription(data.description || "");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load playlist");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlaylist();
  }, [playlistId]);

  const handleEdit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !description.trim()) {
      toast.error("Name and description are required");
      return;
    }

    try {
      setSaving(true);

      const response = await api.patch(`/playlist/${playlistId}`, {
        name: name.trim(),
        description: description.trim(),
      });

      setPlaylist(response.data.data);
      setEditing(false);
      toast.success("Playlist updated successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update playlist");
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveVideo = async (videoId) => {
    if (!window.confirm("Are you sure you want to remove this video from the playlist?")) {
      return;
    }

    try {
      const response = await api.delete(
        `/playlist/${playlistId}/videos/${videoId}`
      );
      setPlaylist(response.data.data);
      toast.success("Video removed from playlist");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to remove video");
    }
  };

  const handleDeletePlaylist = async () => {
    if (!window.confirm("Are you sure you want to delete this playlist?")) {
      return;
    }

    try {
      await api.delete(`/playlist/${playlistId}`);
      toast.success("Playlist deleted successfully");
      navigate("/playlists", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete playlist");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 p-6 text-center text-sm text-gray-400">
        Loading playlist...
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="min-h-screen bg-gray-950 p-6 text-center text-white">
        <p>Playlist not found.</p>
        <Link to="/playlists" className="mt-4 inline-block text-red-500 hover:underline">
          Back to Playlists
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-gray-950 px-3 py-5 text-white sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/playlists"
          className="mb-5 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white sm:mb-6"
        >
          <ArrowLeft size={18} /> Back to Playlists
        </Link>

        <div className="mb-6 rounded-xl border border-gray-800 bg-gray-900 p-3 sm:mb-8 sm:p-7">
          {editing ? (
            <form onSubmit={handleEdit} className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold sm:text-xl">Edit Playlist</h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setName(playlist.name || "");
                    setDescription(playlist.description || "");
                  }}
                  className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-gray-800 hover:text-white"
                  aria-label="Cancel editing"
                >
                  <X size={20} />
                </button>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">Playlist Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  required
                  className="w-full min-w-0 rounded-lg border border-gray-700 bg-gray-800 px-3 py-3 text-sm outline-none focus:border-red-500 sm:px-4"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  maxLength={1000}
                  required
                  className="w-full min-w-0 resize-y rounded-lg border border-gray-700 bg-gray-800 px-3 py-3 text-sm outline-none focus:border-red-500 sm:px-4"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-medium hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          ) : (
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="min-w-0">
                <div className="mb-3 flex items-center gap-2 text-red-500">
                  <ListVideo size={22} />
                  <span className="text-sm font-medium">Playlist</span>
                </div>

                <h1 className="break-words text-2xl font-bold sm:text-3xl">
                  {playlist.name}
                </h1>
                <p className="mt-3 whitespace-pre-wrap break-words text-sm text-gray-400 sm:text-base">
                  {playlist.description}
                </p>
                <p className="mt-3 text-xs text-gray-500 sm:text-sm">
                  {playlist.videos?.length || 0} videos
                </p>
              </div>

              {isOwner && (
                <div className="grid w-full grid-cols-2 gap-2 sm:w-auto">
                  <button
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-800 px-3 py-2.5 text-sm hover:bg-gray-700 sm:px-4"
                  >
                    <Edit size={16} /> Edit
                  </button>
                  <button
                    onClick={handleDeletePlaylist}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600/10 px-3 py-2.5 text-sm text-red-400 hover:bg-red-600/20 sm:px-4"
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <h2 className="mb-4 text-lg font-semibold sm:mb-5 sm:text-xl">
          Videos in this playlist
        </h2>

        {!playlist.videos?.length ? (
          <div className="rounded-xl border border-gray-800 bg-gray-900 p-8 text-center sm:p-10">
            <ListVideo size={40} className="mx-auto mb-3 text-gray-600" />
            <p className="text-sm text-gray-400">No videos in this playlist yet.</p>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {playlist.videos.map((video) => (
              <div
                key={video._id}
                className="flex min-w-0 flex-col gap-3 rounded-xl border border-gray-800 bg-gray-900 p-3 min-[480px]:flex-row min-[480px]:gap-4"
              >
                <Link
                  to={`/watch/${video._id}`}
                  className="block w-full shrink-0 min-[480px]:w-40 sm:w-56"
                >
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="aspect-video w-full rounded-lg object-cover"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    to={`/watch/${video._id}`}
                    className="line-clamp-2 text-sm font-semibold hover:text-red-400 sm:text-base"
                  >
                    {video.title}
                  </Link>

                  <p className="mt-2 line-clamp-2 text-xs text-gray-400 sm:text-sm">
                    {video.description}
                  </p>

                  {video.owner?.username && (
                    <Link
                      to={`/channel/${video.owner.username}`}
                      className="mt-3 inline-block text-xs text-gray-500 hover:text-white sm:text-sm"
                    >
                      {video.owner.fullName || video.owner.username}
                    </Link>
                  )}

                  <p className="mt-1 text-xs text-gray-500">
                    {Number(video.views || 0).toLocaleString()} views
                  </p>
                </div>

                {isOwner && (
                  <button
                    onClick={() => handleRemoveVideo(video._id)}
                    title="Remove video from playlist"
                    aria-label={`Remove ${video.title} from playlist`}
                    className="flex w-full items-center justify-center gap-2 self-start rounded-lg bg-red-600/10 p-2 text-sm text-red-400 hover:bg-red-600/20 min-[480px]:w-auto"
                  >
                    <Trash2 size={17} />
                    <span className="min-[480px]:hidden">Remove Video</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default PlaylistDetail;
