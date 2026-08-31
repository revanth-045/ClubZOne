import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { HeartIcon as HeartOutline } from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolid } from "@heroicons/react/24/solid";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { toggleLike, readErrorMessage } from "../../services/clubzone";
import { compactNumber } from "../../lib/format";

/**
 * Like counter for a post.
 *
 * The count updates optimistically so the tap feels instant, and rolls back if
 * the server rejects it. `onChange` lets the parent keep its list in sync.
 */
const LikeButton = ({ postId, likeCount = 0, likedByMe = false, onChange, size = "md" }) => {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [liked, setLiked] = useState(likedByMe);
  const [count, setCount] = useState(likeCount);
  const [busy, setBusy] = useState(false);
  const [bump, setBump] = useState(false);

  const handleClick = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isAuthenticated) {
      toast("Sign in to like posts", "info");
      navigate("/login");
      return;
    }

    if (busy) return;

    const nextLiked = !liked;
    const nextCount = Math.max(0, count + (nextLiked ? 1 : -1));

    setLiked(nextLiked);
    setCount(nextCount);
    setBusy(true);
    if (nextLiked) {
      setBump(true);
      setTimeout(() => setBump(false), 400);
    }

    try {
      const result = await toggleLike(postId);
      setLiked(result.likedByMe);
      setCount(result.likeCount);
      onChange?.(postId, result);
    } catch (error) {
      setLiked(!nextLiked);
      setCount(count);
      toast(readErrorMessage(error, "Couldn't update the like"), "error");
    } finally {
      setBusy(false);
    }
  };

  const Icon = liked ? HeartSolid : HeartOutline;
  const iconSize = size === "lg" ? "h-6 w-6" : "h-5 w-5";

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-pressed={liked}
      aria-label={liked ? "Unlike this post" : "Like this post"}
      className={`btn ${
        liked
          ? "border border-rose-500/40 bg-rose-500/10 text-rose-500"
          : "btn-ghost text-muted hover:text-rose-500"
      } !px-3 !py-1.5`}
    >
      <Icon className={`${iconSize} ${bump ? "animate-pop" : ""}`} />
      <span className="tabular-nums text-sm font-semibold">{compactNumber(count)}</span>
    </button>
  );
};

export default LikeButton;
