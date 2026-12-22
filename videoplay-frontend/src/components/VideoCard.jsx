
import { Link } from "react-router-dom";
import { MoreVertical } from "lucide-react";

function formatViews(views = 0) {
  const count = Number(views) || 0;

  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M views`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K views`;
  return `${count} views`;
}

function timeAgo(date) {
  if (!date) return "";

  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (!Number.isFinite(seconds) || seconds < 0) return "";

  const days = Math.floor(seconds / 86400);
  if (days >= 365) return `${Math.floor(days / 365)} years ago`;
  if (days >= 30) return `${Math.floor(days / 30)} months ago`;
  if (days >= 1) return `${days} days ago`;

  const hours = Math.floor(seconds / 3600);
  if (hours >= 1) return `${hours} hours ago`;

  const minutes = Math.floor(seconds / 60);
  return minutes >= 1 ? `${minutes} minutes ago` : "Just now";
}

function VideoCard({ video }) {
  const videoId = video._id;
  const owner = video.owner || {};

  return (
    <article className="min-w-0">
      <Link to={`/watch/${videoId}`} className="block">
        <div className="aspect-video overflow-hidden rounded-xl bg-[#272727]">
          <img
            src={video.thumbnail || "https://placehold.co/640x360/272727/ffffff?text=VideoPlay"}
            alt={video.title || "Video thumbnail"}
            className="h-full w-full object-cover transition-transform duration-200 hover:scale-105"
            loading="lazy"
          />
        </div>
      </Link>

      <div className="mt-3 flex gap-3">
        <img
          src={owner.avatar || "https://placehold.co/40x40/333333/ffffff?text=U"}
          alt={owner.username || "Channel"}
          className="h-10 w-10 shrink-0 rounded-full object-cover"
          loading="lazy"
        />

        <div className="min-w-0 flex-1">
          <Link to={`/watch/${videoId}`}>
            <h2 className="line-clamp-2 text-sm font-semibold leading-5 hover:text-gray-300">
              {video.title || "Untitled video"}
            </h2>
          </Link>

          <p className="mt-1 truncate text-xs text-gray-400">
            {owner.fullName || owner.username || "VideoPlay creator"}
          </p>

          <p className="text-xs text-gray-400">
            {formatViews(video.views)} · {timeAgo(video.createdAt)}
          </p>
        </div>

        <button
          type="button"
          aria-label="More options"
          className="h-fit rounded-full p-1 hover:bg-[#272727]"
        >
          <MoreVertical size={19} />
        </button>
      </div>
    </article>
  );
}

export default VideoCard;
