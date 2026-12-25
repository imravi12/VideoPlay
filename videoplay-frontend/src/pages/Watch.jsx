
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  Eye,
  Clock,
  ThumbsUp,
  BookmarkPlus,
  Check,
  X,
  Loader2,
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

function PlaylistPicker({ videoId, isAuthenticated, loginRedirect }) {
  const [showPicker, setShowPicker] = useState(false);
  const [playlists, setPlaylists] = useState([]);
  const [loadingPlaylists, setLoadingPlaylists] = useState(false);
  const [addingPlaylistId, setAddingPlaylistId] = useState(null);

  useEffect(() => {
    if (!showPicker || !isAuthenticated) return;

    let cancelled = false;

    const fetchPlaylists = async () => {
      try {
        setLoadingPlaylists(true);

        const userResponse = await api.get("/users/current-user");
        const userId = userResponse.data.data?._id;

        if (!userId) throw new Error("Unable to identify your account");

        const response = await api.get(`/playlist/user/${userId}`);

        if (!cancelled) {
          setPlaylists(response.data.data || []);
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error.response?.data?.message ||
              error.message ||
              "Unable to load playlists"
          );
        }
      } finally {
        if (!cancelled) setLoadingPlaylists(false);
      }
    };

    fetchPlaylists();

    return () => {
      cancelled = true;
    };
  }, [showPicker, isAuthenticated]);

  const handleAddToPlaylist = async (playlist) => {
    if (addingPlaylistId) return;

    const alreadyAdded = (playlist.videos || []).some((item) => {
      const existingId = typeof item === "string" ? item : item?._id;
      return existingId?.toString() === videoId.toString();
    });

    if (alreadyAdded) {
      toast.error("This video is already in that playlist");
      return;
    }

    try {
      setAddingPlaylistId(playlist._id);

      await api.post(`/playlist/${playlist._id}/videos/${videoId}`);

      setPlaylists((previous) =>
        previous.map((item) =>
          item._id === playlist._id
            ? { ...item, videos: [...(item.videos || []), videoId] }
            : item
        )
      );

      toast.success(`Added to "${playlist.name}"`);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to add video to playlist"
      );
    } finally {
      setAddingPlaylistId(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <Link
        to="/login"
        state={{ from: loginRedirect }}
        className="flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#272727] px-4 py-2 text-xs font-semibold hover:bg-[#3a3a3a] sm:px-5 sm:text-sm"
      >
        <BookmarkPlus size={17} />
        Save to playlist
      </Link>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setShowPicker((previous) => !previous)}
        className="flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#272727] px-4 py-2 text-xs font-semibold hover:bg-[#3a3a3a] sm:px-5 sm:text-sm"
      >
        <BookmarkPlus size={17} />
        Save to playlist
      </button>

      {showPicker && (
        <div className="absolute left-0 top-12 z-30 w-[min(320px,calc(100vw-2rem))] rounded-xl border border-gray-700 bg-[#202020] p-4 shadow-xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Save to playlist</h3>

            <button
              type="button"
              onClick={() => setShowPicker(false)}
              className="rounded-full p-2 hover:bg-[#3a3a3a]"
              aria-label="Close playlist picker"
            >
              <X size={18} />
            </button>
          </div>

          {loadingPlaylists ? (
            <div className="flex items-center gap-2 py-5 text-sm text-gray-400">
              <Loader2 size={18} className="animate-spin" />
              Loading playlists...
            </div>
          ) : playlists.length === 0 ? (
            <div className="py-4 text-center">
              <p className="text-sm text-gray-400">
                You haven't created any playlists yet.
              </p>

              <Link
                to="/playlists"
                className="mt-3 inline-block text-sm font-semibold text-red-500 hover:underline"
              >
                Create a playlist
              </Link>
            </div>
          ) : (
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {playlists.map((playlist) => {
                const alreadyAdded = (playlist.videos || []).some((item) => {
                  const existingId = typeof item === "string" ? item : item?._id;
                  return existingId?.toString() === videoId.toString();
                });

                return (
                  <div
                    key={playlist._id}
                    className="flex items-center justify-between gap-3 rounded-lg px-3 py-3 hover:bg-[#303030]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {playlist.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {playlist.videos?.length || 0} videos
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={alreadyAdded || addingPlaylistId !== null}
                      onClick={() => handleAddToPlaylist(playlist)}
                      className="flex min-h-9 shrink-0 items-center justify-center rounded-lg bg-[#383838] px-3 py-2 text-xs font-semibold hover:bg-[#484848] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {addingPlaylistId === playlist._id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : alreadyAdded ? (
                        <span className="flex items-center gap-1">
                          <Check size={14} />
                          Saved
                        </span>
                      ) : (
                        "Add"
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <Link
            to="/playlists"
            className="mt-4 block border-t border-gray-700 pt-3 text-center text-sm text-red-500 hover:underline"
          >
            Manage playlists
          </Link>
        </div>
      )}
    </div>
  );
}

function Watch() {
  const { videoId } = useParams();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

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

        if (lastCountedVideoId.current !== videoId) {
          lastCountedVideoId.current = videoId;

          try {
            const viewResponse = await api.patch(`/videos/${videoId}/views`);

            if (!cancelled) {
              setVideo((current) =>
                current
                  ? { ...current, views: viewResponse.data.data.views }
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

        const statusRequests = isAuthenticated
          ? [
              api.get(`/likes/videos/${videoId}/status`),
              channelId
                ? api.get(`/subscriptions/channel/${channelId}/status`)
                : Promise.resolve(null),
            ]
          : [
              api.get(`/likes/videos/${videoId}/users?page=1&limit=1`),
              username
                ? api.get(`/users/c/${username}`)
                : Promise.resolve(null),
            ];

        const [likeResult, subscriptionResult] =
          await Promise.allSettled(statusRequests);

        if (cancelled) return;

        if (likeResult.status === "fulfilled") {
          const likeData = likeResult.value.data.data;

          if (isAuthenticated) setIsLiked(likeData.isLiked);
          setTotalLikes(likeData.totalLikes || 0);
        } else {
          console.error("Like information failed:", likeResult.reason);
        }

        if (
          subscriptionResult.status === "fulfilled" &&
          subscriptionResult.value
        ) {
          const subscriptionData = subscriptionResult.value.data.data;

          if (isAuthenticated) {
            setIsSubscribed(subscriptionData.isSubscribed);
            setTotalSubscribers(subscriptionData.totalSubscribers || 0);
          } else {
            setTotalSubscribers(subscriptionData.subscribersCount || 0);
          }
        } else if (subscriptionResult.status === "rejected") {
          console.error(
            "Subscription information failed:",
            subscriptionResult.reason
          );
        }

        try {
          const relatedResponse = await api.get("/videos?page=1&limit=12");

          if (!cancelled) {
            const videos = relatedResponse.data.data.videos || [];
            setRelatedVideos(videos.filter((item) => item._id !== videoId));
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

  const handleLike = async () => {
    if (!isAuthenticated || likeLoading) return;

    setLikeLoading(true);

    try {
      const response = await api.post(`/likes/videos/${videoId}`);
      const data = response.data.data;

      setIsLiked(data.isLiked);
      setTotalLikes(data.totalLikes);

      toast.success(data.isLiked ? "Video liked" : "Video unliked");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update like"
      );
    } finally {
      setLikeLoading(false);
    }
  };

  const handleSubscription = async () => {
    if (!isAuthenticated || !video?.owner?._id || subscriptionLoading) return;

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
        error.response?.data?.message || "Unable to update subscription"
      );
    } finally {
      setSubscriptionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0f0f0f] text-white">
        Loading video...
      </div>
    );
  }

  if (!video) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0f0f0f] px-4 text-center text-white">
        Video not found or failed to load.
      </div>
    );
  }

  const owner = video.owner || {};

  const isOwnChannel =
    user?._id &&
    owner._id &&
    user._id.toString() === owner._id.toString();

  const loginRedirect = { pathname: `/watch/${videoId}` };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0f0f0f] text-white">
      {/* Header */}
      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-[#272727] bg-[#0f0f0f] px-3 sm:h-16 sm:gap-4 sm:px-5 md:px-8">
        <Link
          to="/"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-[#272727]"
          aria-label="Back to home"
        >
          <ArrowLeft size={21} />
        </Link>

        <Link to="/" className="text-lg font-bold tracking-tight sm:text-xl">
          <span className="text-red-600">Video</span>Play
        </Link>
      </header>

      <main className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-7 px-3 py-4 sm:px-5 sm:py-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6 lg:px-8 xl:grid-cols-[minmax(0,1fr)_400px]">
        {/* Main video section */}
        <section className="min-w-0">
          {/* Video player */}
          <div className="aspect-video w-full overflow-hidden rounded-lg bg-black sm:rounded-xl">
            <video
              key={video._id}
              src={video.videoFile}
              poster={video.thumbnail}
              controls
              autoPlay
              playsInline
              className="h-full w-full object-contain"
            >
              Your browser does not support HTML video.
            </video>
          </div>

          {/* Video title */}
          <h1 className="mt-3 break-words text-lg font-bold leading-6 sm:mt-4 sm:text-xl sm:leading-7 md:text-2xl">
            {video.title}
          </h1>

          {/* Views and date */}
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400 sm:text-sm">
            <span className="flex items-center gap-1">
              <Eye size={15} />
              {formatViews(video.views)} views
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Clock size={15} />
              {timeAgo(video.createdAt)}
            </span>
          </div>

          {/* Actions */}
          <div className="relative z-10 my-4 flex flex-wrap items-center gap-2 sm:gap-3">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLike}
                disabled={likeLoading}
                className={`flex min-h-10 items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:px-5 sm:text-sm ${
                  isLiked
                    ? "bg-blue-600 text-white"
                    : "bg-[#272727] text-white hover:bg-[#3a3a3a]"
                } disabled:cursor-not-allowed disabled:opacity-60`}
              >
                <ThumbsUp
                  size={17}
                  fill={isLiked ? "currentColor" : "none"}
                />
                {likeLoading ? "Please wait..." : isLiked ? "Liked" : "Like"}
                <span>{formatCount(totalLikes)}</span>
              </button>
            ) : (
              <Link
                to="/login"
                state={{ from: loginRedirect }}
                className="flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#272727] px-4 py-2 text-xs font-semibold hover:bg-[#3a3a3a] sm:px-5 sm:text-sm"
              >
                <ThumbsUp size={17} />
                Sign in to like
                <span>{formatCount(totalLikes)}</span>
              </Link>
            )}

            <PlaylistPicker
              videoId={videoId}
              isAuthenticated={isAuthenticated}
              loginRedirect={loginRedirect}
            />
          </div>

          {/* Channel information */}
          <div className="my-4 flex flex-col gap-3 border-y border-[#272727] py-4 sm:my-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                to={`/channel/${owner.username}`}
                className="shrink-0"
              >
                <img
                  src={
                    owner.avatar ||
                    "https://placehold.co/48x48/333333/ffffff?text=U"
                  }
                  alt={owner.username || "Channel"}
                  className="h-10 w-10 rounded-full object-cover sm:h-12 sm:w-12"
                />
              </Link>

              <div className="min-w-0">
                <Link
                  to={`/channel/${owner.username}`}
                  className="block truncate text-sm font-semibold hover:text-gray-300 sm:text-base"
                >
                  {owner.fullName || owner.username || "VideoPlay Creator"}
                </Link>

                <p className="truncate text-xs text-gray-400">
                  @{owner.username || "creator"}
                </p>

                <p className="text-xs text-gray-400">
                  {formatCount(totalSubscribers)} subscribers
                </p>
              </div>
            </div>

            {!isOwnChannel &&
              (isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleSubscription}
                  disabled={subscriptionLoading}
                  className={`min-h-10 w-full rounded-full px-5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${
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
                  className="flex min-h-10 w-full items-center justify-center rounded-full bg-white px-5 py-2 text-sm font-semibold text-black hover:bg-gray-200 sm:w-auto"
                >
                  Sign in to subscribe
                </Link>
              ))}
          </div>

          {/* Description */}
          <div className="rounded-xl bg-[#202020] p-3.5 sm:p-4">
            <p className="mb-2 text-xs font-semibold sm:text-sm">
              {formatViews(video.views)} views · {timeAgo(video.createdAt)}
            </p>

            <p
              className={`whitespace-pre-wrap break-words text-xs leading-6 text-gray-200 sm:text-sm ${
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
                className="mt-2 text-xs font-semibold hover:text-gray-300 sm:text-sm"
              >
                {descriptionExpanded ? "Show less" : "Show more"}
              </button>
            )}
          </div>

          {/* Comments */}
          <div className="mt-6 min-w-0">
            <Comments videoId={videoId} />
          </div>
        </section>

        {/* Related videos */}
        <aside className="min-w-0">
          <h2 className="mb-4 text-base font-bold sm:text-lg">
            Related videos
          </h2>

          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-1">
            {relatedVideos.map((item) => (
              <Link
                key={item._id}
                to={`/watch/${item._id}`}
                className="group flex min-w-0 gap-3"
              >
                <div className="aspect-video w-36 shrink-0 overflow-hidden rounded-lg bg-[#272727] sm:w-44 lg:w-40 xl:w-44">
                  <img
                    src={item.thumbnail}
                    alt={item.title || "Related video"}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-2 break-words text-xs font-semibold leading-5 group-hover:text-gray-300 sm:text-sm">
                    {item.title}
                  </h3>

                  <p className="mt-1 truncate text-xs text-gray-400">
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
