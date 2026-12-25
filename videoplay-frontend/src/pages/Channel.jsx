
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { Bell, Check, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

function Channel() {
  const { username } = useParams();
  const currentUser = useSelector((state) => state.auth.user);

  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);

  useEffect(() => {
    const fetchChannel = async () => {
      try {
        setLoading(true);

        const profileResponse = await api.get(`/users/c/${username}`);
        const channelData = profileResponse.data.data;

        setChannel(channelData);

        const videosResponse = await api.get("/videos", {
          params: {
            ownerId: channelData._id,
            page: 1,
            limit: 12,
          },
        });

        setVideos(videosResponse.data.data.videos || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load channel"
        );
        setChannel(null);
      } finally {
        setLoading(false);
      }
    };

    fetchChannel();
  }, [username]);

  const isOwnChannel =
    currentUser?._id &&
    channel?._id &&
    currentUser._id === channel._id;

  const handleSubscription = async () => {
    if (!channel || subscriptionLoading) return;

    try {
      setSubscriptionLoading(true);

      if (channel.isSubscribed) {
        await api.delete(`/subscriptions/channel/${channel._id}`);

        setChannel((prev) => ({
          ...prev,
          isSubscribed: false,
          subscribersCount: Math.max(
            0,
            (prev.subscribersCount || 0) - 1
          ),
        }));

        toast.success("Unsubscribed successfully");
      } else {
        await api.post(`/subscriptions/channel/${channel._id}`);

        setChannel((prev) => ({
          ...prev,
          isSubscribed: true,
          subscribersCount: (prev.subscribersCount || 0) + 1,
        }));

        toast.success("Subscribed successfully");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Subscription action failed"
      );
    } finally {
      setSubscriptionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gray-400">
        <LoaderCircle className="animate-spin" size={30} />
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="px-4 py-20 text-center text-gray-400">
        Channel not found.
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl overflow-x-hidden px-3 py-4 text-white sm:px-6 sm:py-6">
      {/* Channel banner */}
      <div className="h-28 overflow-hidden rounded-xl bg-gradient-to-r from-purple-900 via-indigo-900 to-gray-900 sm:h-40 md:h-52">
        {channel.coverImage && (
          <img
            src={channel.coverImage}
            alt="Channel banner"
            className="h-full w-full object-cover"
          />
        )}
      </div>

      {/* Channel information */}
      <div className="flex flex-col gap-4 border-b border-gray-800 py-5 sm:gap-5 sm:py-7 md:flex-row md:items-center">
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <img
            src={channel.avatar}
            alt={channel.fullName}
            className="h-20 w-20 shrink-0 rounded-full border-2 border-gray-700 object-cover sm:h-28 sm:w-28 md:h-32 md:w-32"
          />

          <div className="min-w-0 flex-1">
            <h1 className="break-words text-xl font-bold sm:text-2xl md:text-3xl">
              {channel.fullName}
            </h1>

            <p className="mt-1 truncate text-sm text-gray-400">
              @{channel.username}
            </p>

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400 sm:text-sm">
              <span>
                {channel.subscribersCount || 0} subscribers
              </span>
              <span>
                {channel.videosCount || 0} videos
              </span>
            </div>
          </div>
        </div>

        {!isOwnChannel && (
          <button
            type="button"
            onClick={handleSubscription}
            disabled={subscriptionLoading}
            className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:w-fit md:ml-auto ${
              channel.isSubscribed
                ? "bg-gray-700 text-white hover:bg-gray-600"
                : "bg-white text-black hover:bg-gray-200"
            }`}
          >
            {subscriptionLoading ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : channel.isSubscribed ? (
              <Check size={18} />
            ) : (
              <Bell size={18} />
            )}

            {channel.isSubscribed ? "Subscribed" : "Subscribe"}
          </button>
        )}
      </div>

      {/* Channel videos */}
      <section className="py-5 sm:py-7">
        <h2 className="mb-4 text-lg font-semibold sm:mb-6 sm:text-xl">
          Videos
        </h2>

        {videos.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400 sm:text-base">
            This channel has not uploaded any videos yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-4 gap-y-6 min-[480px]:grid-cols-2 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
            {videos.map((video) => (
              <Link
                key={video._id}
                to={`/watch/${video._id}`}
                className="group min-w-0"
              >
                <div className="aspect-video overflow-hidden rounded-lg bg-gray-800 sm:rounded-xl">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>

                <h3 className="mt-2 line-clamp-2 text-sm font-semibold leading-5 group-hover:text-gray-300 sm:mt-3 sm:text-base sm:leading-6">
                  {video.title}
                </h3>

                <p className="mt-1.5 text-xs text-gray-400 sm:mt-2 sm:text-sm">
                  {video.views || 0} views
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Channel;
