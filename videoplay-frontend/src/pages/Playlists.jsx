
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Plus, ListVideo, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

function Playlists() {
  const { user } = useSelector((state) => state.auth);

  const [playlists, setPlaylists] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const fetchPlaylists = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/playlist/user/${user._id}`);
      setPlaylists(response.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load playlists");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) fetchPlaylists();
  }, [user?._id]);

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();

    if (!name.trim() || !description.trim()) {
      toast.error("Please enter playlist name and description");
      return;
    }

    try {
      setCreating(true);

      const response = await api.post("/playlist", {
        name: name.trim(),
        description: description.trim(),
      });

      setPlaylists((previous) => [response.data.data, ...previous]);
      setName("");
      setDescription("");
      toast.success("Playlist created successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create playlist");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0f0f0f] px-3 py-5 text-white sm:px-6 sm:py-8 md:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl font-bold sm:text-3xl">Your Playlists</h1>
          <p className="mt-2 text-xs text-gray-400 sm:text-sm">
            Create and manage your video collections.
          </p>
        </div>

        <form
          onSubmit={handleCreatePlaylist}
          className="mb-8 w-full max-w-2xl rounded-xl border border-gray-800 bg-[#181818] p-3 sm:mb-10 sm:p-5"
        >
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold sm:mb-5 sm:text-xl">
            <Plus size={21} /> Create a Playlist
          </h2>

          <div className="space-y-4">
            <input
              type="text"
              placeholder="Playlist name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
              className="w-full min-w-0 rounded-lg border border-gray-700 bg-[#0f0f0f] px-3 py-3 text-sm outline-none focus:border-red-500 sm:px-4"
            />

            <textarea
              placeholder="Playlist description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={500}
              required
              className="w-full min-w-0 resize-none rounded-lg border border-gray-700 bg-[#0f0f0f] px-3 py-3 text-sm outline-none focus:border-red-500 sm:px-4"
            />

            <button
              type="submit"
              disabled={creating}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-medium transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {creating ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
              {creating ? "Creating..." : "Create Playlist"}
            </button>
          </div>
        </form>

        <div>
          <h2 className="mb-4 text-lg font-semibold sm:mb-5 sm:text-xl">
            Your Collections
          </h2>

          {loading ? (
            <div className="flex items-center gap-2 py-10 text-sm text-gray-400">
              <Loader2 className="animate-spin" /> Loading playlists...
            </div>
          ) : playlists.length === 0 ? (
            <div className="rounded-xl border border-gray-800 bg-[#181818] px-4 py-12 text-center sm:py-14">
              <ListVideo size={44} className="mx-auto mb-4 text-gray-500" />
              <h3 className="text-lg font-semibold">No playlists yet</h3>
              <p className="mt-2 text-sm text-gray-400">
                Create your first playlist above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {playlists.map((playlist) => (
                <Link
                  key={playlist._id}
                  to={`/playlists/${playlist._id}`}
                  className="group min-w-0 rounded-xl border border-gray-800 bg-[#181818] p-3 transition hover:border-gray-600 sm:p-5"
                >
                  <div className="mb-3 flex h-28 items-center justify-center rounded-lg bg-[#252525] sm:mb-4 sm:h-36">
                    <ListVideo size={42} className="text-gray-400 transition group-hover:text-red-500 sm:size-12" />
                  </div>

                  <h3 className="truncate text-base font-semibold sm:text-lg">
                    {playlist.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs text-gray-400 sm:text-sm">
                    {playlist.description}
                  </p>
                  <p className="mt-3 text-xs text-gray-500 sm:mt-4 sm:text-sm">
                    {playlist.videos?.length || 0} videos
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Playlists;
