
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Upload as UploadIcon,
  Video,
  Image,
  LoaderCircle,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

function Upload() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !videoFile || !thumbnail) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("videoFile", videoFile);
      formData.append("thumbnail", thumbnail);

      const response = await api.post("/videos", formData);
      const uploadedVideo = response.data.data;

      toast.success("Video uploaded successfully!");
      navigate(`/watch/${uploadedVideo._id}`);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Video upload failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden px-3 py-5 text-white sm:px-6 sm:py-8">
      <div className="mx-auto max-w-3xl">
        {/* Heading */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-xl font-bold sm:text-2xl">
            Upload Video
          </h1>
          <p className="mt-2 text-xs text-gray-400 sm:text-sm">
            Share your video with the VideoPlay community.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-gray-800 bg-[#111111] p-3 sm:space-y-6 sm:p-6"
        >
          {/* Title */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Video Title *
            </label>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter video title"
              maxLength={100}
              required
              className="w-full min-w-0 rounded-lg border border-gray-700 bg-[#181818] px-3 py-3 text-sm outline-none transition focus:border-purple-500 sm:px-4"
            />

            <p className="mt-1 text-right text-xs text-gray-500">
              {title.length}/100
            </p>
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell viewers about your video"
              rows={5}
              className="w-full min-w-0 resize-y rounded-lg border border-gray-700 bg-[#181818] px-3 py-3 text-sm outline-none transition focus:border-purple-500 sm:px-4"
            />
          </div>

          {/* File selection */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Video */}
            <div className="min-w-0">
              <label className="mb-2 block text-sm font-medium">
                Video File *
              </label>

              <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-700 bg-[#181818] p-4 text-center transition hover:border-purple-500 active:border-purple-500 sm:min-h-44 sm:p-6">
                <Video
                  size={32}
                  className="mb-3 shrink-0 text-purple-400 sm:size-9"
                />

                <span className="w-full break-all text-sm text-gray-300">
                  {videoFile ? videoFile.name : "Choose a video file"}
                </span>

                <span className="mt-2 text-xs text-gray-500">
                  Select your video
                </span>

                <input
                  type="file"
                  accept="video/*"
                  required
                  className="hidden"
                  onChange={(e) =>
                    setVideoFile(e.target.files?.[0] || null)
                  }
                />
              </label>
            </div>

            {/* Thumbnail */}
            <div className="min-w-0">
              <label className="mb-2 block text-sm font-medium">
                Thumbnail *
              </label>

              <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-700 bg-[#181818] p-4 text-center transition hover:border-purple-500 active:border-purple-500 sm:min-h-44 sm:p-6">
                <Image
                  size={32}
                  className="mb-3 shrink-0 text-purple-400 sm:size-9"
                />

                <span className="w-full break-all text-sm text-gray-300">
                  {thumbnail ? thumbnail.name : "Choose a thumbnail"}
                </span>

                <span className="mt-2 text-xs text-gray-500">
                  Select an image
                </span>

                <input
                  type="file"
                  accept="image/*"
                  required
                  className="hidden"
                  onChange={(e) =>
                    setThumbnail(e.target.files?.[0] || null)
                  }
                />
              </label>
            </div>
          </div>

          {/* Thumbnail Preview */}
          {thumbnail && (
            <div className="min-w-0">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-medium text-gray-300">
                  Thumbnail Preview
                </p>

                <button
                  type="button"
                  onClick={() => setThumbnail(null)}
                  className="rounded-full p-1 text-gray-400 transition hover:bg-gray-800 hover:text-white"
                  aria-label="Remove thumbnail"
                >
                  <X size={18} />
                </button>
              </div>

              <img
                src={URL.createObjectURL(thumbnail)}
                alt="Thumbnail preview"
                className="aspect-video w-full max-w-md rounded-lg border border-gray-800 object-cover"
              />
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 px-4 py-3 text-sm font-semibold transition hover:bg-purple-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
          >
            {loading ? (
              <>
                <LoaderCircle size={20} className="animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <UploadIcon size={20} />
                Upload Video
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Upload;
