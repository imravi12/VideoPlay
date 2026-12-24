
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  Eye,
  Clock,
  ThumbsUp,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import Comments from "../components/Comments";

function formatViews(views = 0) {
  const count = Number(views) || 0;

  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;

  return count.toString();
}

function formatCount(count = 0) {
  const value = Number(count) || 0;

  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;

  return value.toString();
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

function Watch() {
  const { videoId } = useParams();

  const { user, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const [video, setVideo] = useState(null);
  const [relatedVideos, setRelatedVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isLiked, setIsLiked] = useState(false);
  const [totalLikes, setTotalLikes] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);

  const [isSubscribed, setIsSubscribed] = useState(false);
  const [totalSubscribers, setTotalSubscribers] = useState(0);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);

  const [descriptionExpanded, setDescriptionExpanded] = useState(false);

  const lastCountedVideoId = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const loadVideo = async () => {
      setLoading(true);
      setVideo(null);
      setRelatedVideos([]);
      setIsLiked(false);
      setTotalLikes(0);
      setIsSubscribed(false);
      setTotalSubscribers(0);
      setDescriptionExpanded(false);

      try {
        const response = await api.get(`/videos/${videoId}`);
        const fetchedVideo = response.data.data;

        if (cancelled) return;

        setVideo(fetchedVideo);

        // Increment views only once per video visit.
        if (lastCountedVideoId.current !== videoId) {
          lastCountedVideoId.current = videoId;

          try {
            const viewResponse = await api.patch(
              `/videos/${videoId}/views`
            );

            if (!cancelled) {
              setVideo((current) =>
                current
                  ? {
                      ...current,
                      views: viewResponse.data.data.views,
                    }
                  : current
              );
            }
          } catch (error) {
            console.error("View count update failed:", error);
          }
        }

        if (cancelled) return;

        const channelId = fetchedVideo.owner?._id;
        const username = fetchedVideo.owner?.username;

        // Authenticated visitors can see their personal status.
        // Logged-out visitors can still see public counts.
        const statusRequests = isAuthenticated
          ? [
              api.get(`/likes/videos/${videoId}/status`),
              channelId
                ? api.get(
                    `/subscriptions/channel/${channelId}/status`
                  )
                : Promise.resolve(null),
            ]
          : [
              api.get(
                `/likes/videos/${videoId}/users?page=1&limit=1`
              ),
              username
                ? api.get(`/users/c/${username}`)
                : Promise.resolve(null),
            ];

        const [likeResult, subscriptionResult] =
          await Promise.allSettled(statusRequests);

        if (cancelled) return;

        if (likeResult.status === "fulfilled") {
          const likeData = likeResult.value.data.data;

          if (isAuthenticated) {
            setIsLiked(likeData.isLiked);
            setTotalLikes(likeData.totalLikes);
          } else {
            setTotalLikes(likeData.totalLikes || 0);
          }
        } else {
          console.error("Like information failed:", likeResult.reason);
        }

        if (
          subscriptionResult.status === "fulfilled" &&
          subscriptionResult.value
        ) {
          const subscriptionData =
            subscriptionResult.value.data.data;

          if (isAuthenticated) {
            setIsSubscribed(subscriptionData.isSubscribed);
            setTotalSubscribers(subscriptionData.totalSubscribers);
          } else {
            setTotalSubscribers(
              subscriptionData.subscribersCount || 0
            );
          }
        } else if (subscriptionResult.status === "rejected") {
          console.error(
            "Subscription information failed:",
            subscriptionResult.reason
          );
        }

        // Load related videos.
        try {
          const relatedResponse = await api.get(
            "/videos?page=1&limit=12"
          );

          if (!cancelled) {
            const videos = relatedResponse.data.data.videos || [];

            setRelatedVideos(
              videos.filter((item) => item._id !== videoId)
            );
          }
        } catch (error) {
          console.error("Related videos could not be loaded:", error);
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error.response?.data?.message || "Unable to load this video"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadVideo();

    return () => {
      cancelled = true;
    };
  }, [videoId, isAuthenticated]);

  // Like / Unlike video
  const handleLike = async () => {
    if (!isAuthenticated) return;

    if (likeLoading) return;

    setLikeLoading(true);

    try {
      const response = await api.post(`/likes/videos/${videoId}`);
      const data = response.data.data;

      setIsLiked(data.isLiked);
      setTotalLikes(data.totalLikes);

      toast.success(
        data.isLiked ? "Video liked" : "Video unliked"
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update like"
      );
    } finally {
      setLikeLoading(false);
    }
  };

  // Subscribe / Unsubscribe
  const handleSubscription = async () => {
    if (!isAuthenticated || !video?.owner?._id || subscriptionLoading) {
      return;
    }

    const channelId = video.owner._id;

    setSubscriptionLoading(true);

    try {
      if (isSubscribed) {
        await api.delete(`/subscriptions/channel/${channelId}`);

        setIsSubscribed(false);
        setTotalSubscribers((count) => Math.max(0, count - 1));

        toast.success("Unsubscribed successfully");
      } else {
        await api.post(`/subscriptions/channel/${channelId}`);

        setIsSubscribed(true);
        setTotalSubscribers((count) => count + 1);

        toast.success("Subscribed successfully");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to update subscription"
      );
    } finally {
      setSubscriptionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Loading video...
      </div>
    );
  }

  if (!video) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Video not found or failed to load.
      </div>
    );
  }

  const owner = video.owner || {};

  const isOwnChannel =
    user?._id &&
    owner._id &&
    user._id.toString() === owner._id.toString();

  const loginRedirect = {
    pathname: `/watch/${videoId}`,
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-[#272727] bg-[#0f0f0f] px-4 md:px-8">
        <Link
          to="/"
          className="rounded-full p-2 hover:bg-[#272727]"
          aria-label="Back to home"
        >
          <ArrowLeft size={22} />
        </Link>

        <Link to="/" className="text-xl font-bold tracking-tight">
          <span className="text-red-600">Video</span>Play
        </Link>
      </header>

      <main className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-8">
        <section className="min-w-0">
          {/* Video Player */}
          <div className="aspect-video overflow-hidden rounded-xl bg-black">
            <video
              key={video._id}
              src={video.videoFile}
              poster={video.thumbnail}
              controls
              autoPlay
              playsInline
              className="h-full w-full"
            >
              Your browser does not support HTML video.
            </video>
          </div>

          {/* Video Title */}
          <h1 className="mt-4 text-xl font-bold leading-7 md:text-2xl">
            {video.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-gray-400">
            <span className="flex items-center gap-1">
              <Eye size={16} />
              {formatViews(video.views)} views
            </span>

            <span>·</span>

            <span className="flex items-center gap-1">
              <Clock size={16} />
              {timeAgo(video.createdAt)}
            </span>
          </div>

          {/* Like Button */}
          <div className="my-4 flex flex-wrap items-center gap-3">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLike}
                disabled={likeLoading}
                className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  isLiked
                    ? "bg-blue-600 text-white"
                    : "bg-[#272727] text-white hover:bg-[#3a3a3a]"
                } disabled:cursor-not-allowed disabled:opacity-60`}
              >
                <ThumbsUp
                  size={18}
                  fill={isLiked ? "currentColor" : "none"}
                />

                {likeLoading
                  ? "Please wait..."
                  : isLiked
                    ? "Liked"
                    : "Like"}

                <span>{formatCount(totalLikes)}</span>
              </button>
            ) : (
              <Link
                to="/login"
                state={{ from: loginRedirect }}
                className="flex items-center gap-2 rounded-full bg-[#272727] px-5 py-2.5 text-sm font-semibold hover:bg-[#3a3a3a]"
              >
                <ThumbsUp size={18} />
                Sign in to like
                <span>{formatCount(totalLikes)}</span>
              </Link>
            )}
          </div>

          {/* Channel Information */}
          <div className="my-5 flex flex-wrap items-center justify-between gap-4 border-y border-[#272727] py-4">
            <div className="flex min-w-0 items-center gap-3">
              <img
                src={
                  owner.avatar ||
                  "https://placehold.co/48x48/333333/ffffff?text=U"
                }
                alt={owner.username || "Channel"}
                className="h-12 w-12 rounded-full object-cover"
              />

              <div className="min-w-0">
                <Link
                  to={`/channel/${owner.username}`}
                  className="truncate font-semibold hover:text-gray-300"
                >
                  {owner.fullName || owner.username || "VideoPlay Creator"}
                </Link>

                <p className="text-sm text-gray-400">
                  @{owner.username || "creator"}
                </p>

                <p className="text-xs text-gray-400">
                  {formatCount(totalSubscribers)} subscribers
                </p>
              </div>
            </div>

            {!isOwnChannel && (
              isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleSubscription}
                  disabled={subscriptionLoading}
                  className={`rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSubscribed
                      ? "bg-[#272727] text-white hover:bg-[#3a3a3a]"
                      : "bg-white text-black hover:bg-gray-200"
                  }`}
                >
                  {subscriptionLoading
                    ? "Please wait..."
                    : isSubscribed
                      ? "Subscribed"
                      : "Subscribe"}
                </button>
              ) : (
                <Link
                  to="/login"
                  state={{ from: loginRedirect }}
                  className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-gray-200"
                >
                  Sign in to subscribe
                </Link>
              )
            )}
          </div>

          {/* Description */}
          <div className="rounded-xl bg-[#202020] p-4">
            <p className="mb-2 text-sm font-semibold">
              {formatViews(video.views)} views · {timeAgo(video.createdAt)}
            </p>

            <p
              className={`whitespace-pre-wrap text-sm leading-6 text-gray-200 ${
                descriptionExpanded ? "" : "line-clamp-3"
              }`}
            >
              {video.description || "No description available."}
            </p>

            {video.description?.length > 180 && (
              <button
                type="button"
                onClick={() =>
                  setDescriptionExpanded((previous) => !previous)
                }
                className="mt-2 text-sm font-semibold hover:text-gray-300"
              >
                {descriptionExpanded ? "Show less" : "Show more"}
              </button>
            )}
          </div>

          <Comments videoId={videoId} />
        </section>

        {/* Related Videos */}
        <aside className="min-w-0">
          <h2 className="mb-4 text-lg font-bold">Related videos</h2>

          <div className="flex flex-col gap-4">
            {relatedVideos.map((item) => (
              <Link
                key={item._id}
                to={`/watch/${item._id}`}
                className="group flex gap-3"
              >
                <div className="aspect-video w-40 shrink-0 overflow-hidden rounded-lg bg-[#272727] sm:w-48 lg:w-40">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  />
                </div>

                <div className="min-w-0">
                  <h3 className="line-clamp-2 text-sm font-semibold group-hover:text-gray-300">
                    {item.title}
                  </h3>

                  <p className="mt-2 truncate text-xs text-gray-400">
                    {item.owner?.fullName ||
                      item.owner?.username ||
                      "VideoPlay Creator"}
                  </p>

                  <p className="text-xs text-gray-400">
                    {formatViews(item.views)} views
                  </p>
                </div>
              </Link>
            ))}

            {relatedVideos.length === 0 && (
              <p className="text-sm text-gray-400">
                No related videos available.
              </p>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}

export default Watch;
