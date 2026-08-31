import mongoose from "mongoose";
import Event from "../models/event.model.js";

const shapePost = (post, userId) => ({
  _id: post._id,
  title: post.title,
  description: post.description,
  date: post.date,
  images: post.images || [],
  tags: post.tags || [],
  likeCount: post.likeCount ?? (post.likes?.length || 0),
  likedByMe: userId
    ? (post.likes || []).some((id) => id.toString() === userId.toString())
    : false,
  club: post.club?._id
    ? {
        _id: post.club._id,
        clubname: post.club.clubname,
        image: post.club.image
      }
    : post.club,
  createdAt: post.createdAt
});

/**
 * Global posts feed across every club, newest first.
 * Query: ?page=1&limit=12&club=<clubId>&sort=recent|popular&q=<search>
 */
export const getFeed = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const { club, sort = "recent", q } = req.query;

    const filter = { eventType: "post" };

    if (club && mongoose.Types.ObjectId.isValid(club)) {
      filter.club = club;
    }

    if (q && q.trim()) {
      const rx = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ title: rx }, { description: rx }, { tags: rx }];
    }

    const order = sort === "popular" ? { likeCount: -1, date: -1 } : { date: -1 };

    const [posts, total] = await Promise.all([
      Event.find(filter)
        .sort(order)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("club", "clubname image")
        .lean(),
      Event.countDocuments(filter)
    ]);

    res.status(200).json({
      posts: posts.map((p) => shapePost(p, req.user?._id)),
      page,
      limit,
      total,
      hasMore: page * limit < total
    });
  } catch (err) {
    console.error("getFeed error:", err);
    res.status(500).json({ message: "Failed to load the feed" });
  }
};

export const getPostById = async (req, res) => {
  try {
    const { postId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Event.findById(postId)
      .populate("club", "clubname image")
      .lean();

    if (!post) return res.status(404).json({ message: "Post not found" });

    res.status(200).json(shapePost(post, req.user?._id));
  } catch (err) {
    console.error("getPostById error:", err);
    res.status(500).json({ message: "Failed to load the post" });
  }
};

/**
 * Like / unlike a post. One like per user — the toggle is a single atomic
 * update so concurrent taps can't double-count.
 */
export const toggleLike = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Event.findById(postId).select("likes").lean();
    if (!post) return res.status(404).json({ message: "Post not found" });

    const alreadyLiked = (post.likes || []).some(
      (id) => id.toString() === userId.toString()
    );

    const update = alreadyLiked
      ? { $pull: { likes: userId }, $inc: { likeCount: -1 } }
      : { $addToSet: { likes: userId }, $inc: { likeCount: 1 } };

    const updated = await Event.findByIdAndUpdate(postId, update, {
      new: true
    })
      .select("likeCount")
      .lean();

    res.status(200).json({
      _id: postId,
      likeCount: Math.max(0, updated.likeCount || 0),
      likedByMe: !alreadyLiked
    });
  } catch (err) {
    console.error("toggleLike error:", err);
    res.status(500).json({ message: "Failed to update the like" });
  }
};
