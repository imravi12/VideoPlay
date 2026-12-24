
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload as UploadIcon, Video, Image, LoaderCircle } from "lucide-react";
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
    <div className="mx-auto max-w-3xl px-4 py-8 text-white">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Upload Video</h1>
        <p className="mt-2 text-sm text-gray-400">
          Share your video with the VideoPlay community.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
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
            className="w-full rounded-lg border border-gray-700 bg-[#181818] px-4 py-3 outline-none focus:border-purple-500"
          />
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
            className="w-full resize-y rounded-lg border border-gray-700 bg-[#181818] px-4 py-3 outline-none focus:border-purple-500"
          />
        </div>

        {/* Video file */}
        <div>
          <label className="mb-2 block text-sm font-medium">
            Video File *
          </label>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-700 bg-[#181818] p-8 transition hover:border-purple-500">
            <Video size={35} className="mb-3 text-purple-400" />
            <span className="text-sm text-gray-300">
              {videoFile ? videoFile.name : "Choose a video file"}
            </span>
            <span className="mt-1 text-xs text-gray-500">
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
        <div>
          <label className="mb-2 block text-sm font-medium">
            Thumbnail *
          </label>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-700 bg-[#181818] p-8 transition hover:border-purple-500">
            <Image size={35} className="mb-3 text-purple-400" />
            <span className="text-sm text-gray-300">
              {thumbnail ? thumbnail.name : "Choose a thumbnail"}
            </span>
            <span className="mt-1 text-xs text-gray-500">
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

          {thumbnail && (
            <img
              src={URL.createObjectURL(thumbnail)}
              alt="Thumbnail preview"
              className="mt-4 aspect-video w-64 rounded-lg object-cover"
            />
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 py-3 font-semibold transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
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
  );
}

export default Upload;
