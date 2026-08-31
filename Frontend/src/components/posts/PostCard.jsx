import { Link } from "react-router-dom";
import LikeButton from "./LikeButton";
import Avatar from "../ui/Avatar";
import { relativeTime } from "../../lib/format";

const PostCard = ({ post, onLikeChange }) => {
  const cover = post.images?.[0]?.url;

  return (
    <article className="surface-card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-float">
      {cover && (
        <Link to={`/clubs/${post.club?._id}`} className="block overflow-hidden">
          <img
            src={cover}
            alt={post.title}
            loading="lazy"
            className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
      )}

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center gap-2.5">
          <Avatar name={post.club?.clubname} src={post.club?.image} size="sm" />
          <div className="min-w-0 flex-1">
            <Link
              to={`/clubs/${post.club?._id}`}
              className="block truncate text-sm font-semibold transition-colors hover:text-brand"
            >
              {post.club?.clubname}
            </Link>
            <p className="text-xs text-muted">{relativeTime(post.date)}</p>
          </div>
        </div>

        <h3 className="font-display text-lg font-bold leading-snug text-ink">{post.title}</h3>

        <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
          {post.description}
        </p>

        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {post.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="chip">#{tag}</span>
            ))}
          </div>
        )}

        <div className="mt-1 flex items-center justify-between border-t border-line pt-3">
          <LikeButton
            postId={post._id}
            likeCount={post.likeCount}
            likedByMe={post.likedByMe}
            onChange={onLikeChange}
          />
          <Link
            to={`/clubs/${post.club?._id}`}
            className="text-xs font-semibold text-muted transition-colors hover:text-brand"
          >
            View club →
          </Link>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
