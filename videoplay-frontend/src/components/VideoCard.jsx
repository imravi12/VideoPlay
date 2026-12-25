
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

  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );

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
    <article className="group min-w-0 w-full">
      {/* Thumbnail */}
      <Link
        to={`/watch/${videoId}`}
        className="block overflow-hidden rounded-xl bg-[#272727]"
      >
        <div className="aspect-video overflow-hidden">
          <img
            src={
              video.thumbnail ||
              "https://placehold.co/640x360/272727/ffffff?text=VideoPlay"
            }
            alt={video.title || "Video thumbnail"}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </div>
      </Link>

      {/* Video information */}
      <div className="mt-2.5 flex items-start gap-2.5 sm:mt-3 sm:gap-3">

        {/* Creator avatar */}
        <Link
          to={`/channel/${owner.username}`}
          className="mt-0.5 shrink-0"
          aria-label={`Visit ${owner.fullName || owner.username || "creator"} channel`}
        >
          <img
            src={
              owner.avatar ||
              "https://placehold.co/40x40/272727/ffffff?text=U"
            }
            alt={owner.fullName || "Creator"}
            className="h-8 w-8 rounded-full object-cover sm:h-9 sm:w-9"
            loading="lazy"
          />
        </Link>

        {/* Title and creator details */}
        <div className="min-w-0 flex-1">
          <Link to={`/watch/${videoId}`}>
            <h2 className="line-clamp-2 text-[13px] font-semibold leading-[1.4] text-white transition-colors group-hover:text-gray-300 sm:text-sm sm:leading-5">
              {video.title || "Untitled video"}
            </h2>
          </Link>

          <Link
            to={`/channel/${owner.username}`}
            className="mt-1 block truncate text-xs text-gray-400 transition-colors hover:text-white"
          >
            {owner.fullName || owner.username || "VideoPlay creator"}
          </Link>

          <p className="mt-0.5 text-[11px] leading-4 text-gray-400 sm:text-xs">
            {formatViews(video.views)} · {timeAgo(video.createdAt)}
          </p>
        </div>

        {/* More options */}
        <button
          type="button"
          aria-label="More options"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-300 transition-colors hover:bg-[#272727] active:bg-[#383838]"
        >
          <MoreVertical size={19} />
        </button>
      </div>
    </article>
  );
}

export default VideoCard;
