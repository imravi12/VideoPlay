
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
          subscribersCount: Math.max(0, prev.subscribersCount - 1),
        }));

        toast.success("Unsubscribed successfully");
      } else {
        await api.post(`/subscriptions/channel/${channel._id}`);

        setChannel((prev) => ({
          ...prev,
          isSubscribed: true,
          subscribersCount: prev.subscribersCount + 1,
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
      <div className="py-20 text-center text-gray-400">
        Channel not found.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 text-white sm:px-6">
      {/* Channel banner */}
      <div className="h-36 overflow-hidden rounded-xl bg-gradient-to-r from-purple-900 via-indigo-900 to-gray-900 sm:h-52">
        {channel.coverImage && (
          <img
            src={channel.coverImage}
            alt="Channel banner"
            className="h-full w-full object-cover"
          />
        )}
      </div>

      {/* Channel information */}
      <div className="flex flex-col gap-5 border-b border-gray-800 py-7 sm:flex-row sm:items-center">
        <img
          src={channel.avatar}
          alt={channel.fullName}
          className="h-24 w-24 rounded-full border-2 border-gray-700 object-cover sm:h-32 sm:w-32"
        />

        <div className="flex-1">
          <h1 className="text-2xl font-bold sm:text-3xl">
            {channel.fullName}
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            @{channel.username}
          </p>

          <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-400">
            <span>
              {channel.subscribersCount || 0} subscribers
            </span>
            <span>
              {channel.videosCount || 0} videos
            </span>
          </div>
        </div>

        {!isOwnChannel && (
          <button
            onClick={handleSubscription}
            disabled={subscriptionLoading}
            className={`flex items-center justify-center gap-2 rounded-full px-6 py-3 font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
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
      <section className="py-7">
        <h2 className="mb-6 text-xl font-semibold">Videos</h2>

        {videos.length === 0 ? (
          <p className="py-12 text-center text-gray-400">
            This channel has not uploaded any videos yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {videos.map((video) => (
              <Link
                key={video._id}
                to={`/watch/${video._id}`}
                className="group min-w-0"
              >
                <div className="aspect-video overflow-hidden rounded-xl bg-gray-800">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>

                <h3 className="mt-3 line-clamp-2 font-semibold group-hover:text-gray-300">
                  {video.title}
                </h3>

                <p className="mt-2 text-sm text-gray-400">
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
