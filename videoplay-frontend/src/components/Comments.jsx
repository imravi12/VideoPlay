
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  MessageCircle,
  Pencil,
  Trash2,
  X,
  Check,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

function timeAgo(date) {
  if (!date) return "";

  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );

  if (!Number.isFinite(seconds) || seconds < 0) return "";

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`;

  return new Date(date).toLocaleDateString();
}

function Comments({ videoId }) {
  const { user, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchComments = async (pageNumber = 1, append = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      const response = await api.get(
        `/comments/${videoId}?page=${pageNumber}&limit=10`
      );

      const data = response.data.data;
      const fetchedComments = Array.isArray(data?.docs)
        ? data.docs
        : [];

      setComments((previous) =>
        append ? [...previous, ...fetchedComments] : fetchedComments
      );

      setPage(data?.page || pageNumber);
      setTotalPages(data?.totalPages || 1);
    } catch (error) {
      console.error("Comments fetch failed:", error);
      toast.error(
        error.response?.data?.message || "Unable to load comments"
      );
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    setComments([]);
    setPage(1);
    setTotalPages(1);
    setEditingId(null);
    fetchComments(1, false);
  }, [videoId]);

  const handleAddComment = async (event) => {
    event.preventDefault();

    if (!isAuthenticated) return;

    const text = commentText.trim();

    if (!text) {
      toast.error("Please write a comment");
      return;
    }

    setSubmitting(true);

    try {
      await api.post(`/comments/${videoId}`, {
        comment: text,
      });

      setCommentText("");
      await fetchComments(1, false);
      toast.success("Comment added");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to add comment"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startEditing = (comment) => {
    setEditingId(comment._id);
    setEditingText(comment.comment);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingText("");
  };

  const handleUpdateComment = async (commentId) => {
    const text = editingText.trim();

    if (!text) {
      toast.error("Comment cannot be empty");
      return;
    }

    setSavingEdit(true);

    try {
      const response = await api.patch(`/comments/c/${commentId}`, {
        comment: text,
      });

      const updatedComment = response.data.data;

      setComments((previous) =>
        previous.map((comment) =>
          comment._id === commentId ? updatedComment : comment
        )
      );

      cancelEditing();
      toast.success("Comment updated");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update comment"
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/comments/c/${commentId}`);

      setComments((previous) =>
        previous.filter((comment) => comment._id !== commentId)
      );

      toast.success("Comment deleted");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to delete comment"
      );
    }
  };

  const loadMore = () => {
    if (page < totalPages && !loadingMore) {
      fetchComments(page + 1, true);
    }
  };

  return (
    <section className="mt-8">
      <h2 className="mb-5 flex items-center gap-2 text-xl font-bold">
        <MessageCircle size={21} />
        Comments
        <span className="text-sm font-normal text-gray-400">
          ({comments.length}{totalPages > 1 ? "+" : ""})
        </span>
      </h2>

      {/* Add Comment */}
      {isAuthenticated ? (
        <form onSubmit={handleAddComment} className="mb-8 flex gap-3">
          <img
            src={
              user?.avatar ||
              "https://placehold.co/40x40/333333/ffffff?text=U"
            }
            alt="Your avatar"
            className="h-10 w-10 shrink-0 rounded-full object-cover"
          />

          <div className="min-w-0 flex-1">
            <textarea
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder="Write a comment..."
              rows={2}
              maxLength={1000}
              className="w-full resize-y border-b border-[#444] bg-transparent pb-2 text-sm text-white outline-none placeholder:text-gray-500 focus:border-white"
            />

            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={submitting || !commentText.trim()}
                className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-black hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Posting..." : "Comment"}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="mb-8 rounded-xl border border-[#333] bg-[#202020] p-4">
          <p className="text-sm text-gray-300">
            Sign in to join the conversation.
          </p>

          <Link
            to="/login"
            state={{ from: { pathname: `/watch/${videoId}` } }}
            className="mt-3 inline-block rounded-full bg-white px-5 py-2 text-sm font-semibold text-black hover:bg-gray-200"
          >
            Sign in to comment
          </Link>
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <p className="py-6 text-sm text-gray-400">
          Loading comments...
        </p>
      ) : comments.length === 0 ? (
        <p className="py-6 text-sm text-gray-400">
          No comments yet. Be the first to comment!
        </p>
      ) : (
        <div className="space-y-6">
          {comments.map((comment) => {
            const owner = comment.owner || {};

            const isOwner =
              isAuthenticated &&
              user?._id &&
              owner._id &&
              user._id.toString() === owner._id.toString();

            return (
              <article key={comment._id} className="flex gap-3">
                <img
                  src={
                    owner.avatar ||
                    "https://placehold.co/40x40/333333/ffffff?text=U"
                  }
                  alt={owner.username || "User"}
                  className="h-10 w-10 shrink-0 rounded-full object-cover"
                />

                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">
                      {owner.fullName || owner.username || "User"}
                    </span>

                    <span className="text-xs text-gray-500">
                      @{owner.username || "user"}
                    </span>

                    <span className="text-xs text-gray-500">
                      {timeAgo(comment.updatedAt || comment.createdAt)}
                      {comment.updatedAt &&
                      comment.createdAt &&
                      new Date(comment.updatedAt).getTime() >
                        new Date(comment.createdAt).getTime() + 1000
                        ? " (edited)"
                        : ""}
                    </span>
                  </div>

                  {editingId === comment._id ? (
                    <div>
                      <textarea
                        value={editingText}
                        onChange={(event) =>
                          setEditingText(event.target.value)
                        }
                        rows={2}
                        maxLength={1000}
                        className="w-full rounded-lg border border-[#444] bg-[#202020] p-3 text-sm text-white outline-none focus:border-gray-300"
                      />

                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateComment(comment._id)
                          }
                          disabled={savingEdit}
                          className="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black disabled:opacity-50"
                        >
                          <Check size={14} />
                          {savingEdit ? "Saving..." : "Save"}
                        </button>

                        <button
                          type="button"
                          onClick={cancelEditing}
                          disabled={savingEdit}
                          className="flex items-center gap-1 rounded-full bg-[#333] px-3 py-1.5 text-xs"
                        >
                          <X size={14} />
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-200">
                      {comment.comment}
                    </p>
                  )}

                  {isOwner && editingId !== comment._id && (
                    <div className="mt-2 flex gap-4">
                      <button
                        type="button"
                        onClick={() => startEditing(comment)}
                        className="flex items-center gap-1 text-xs text-gray-400 hover:text-white"
                      >
                        <Pencil size={13} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteComment(comment._id)}
                        className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-400"
                      >
                        <Trash2 size={13} />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {page < totalPages && !loading && (
        <button
          type="button"
          onClick={loadMore}
          disabled={loadingMore}
          className="mt-6 rounded-full bg-[#272727] px-5 py-2 text-sm font-semibold hover:bg-[#3a3a3a] disabled:opacity-50"
        >
          {loadingMore ? "Loading..." : "Load more comments"}
        </button>
      )}
    </section>
  );
}

export default Comments;
