import mongoose from "mongoose";

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    public_id: { type: String, required: true },
    caption: String,
    uploadedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    club: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Club",
      required: true,
      index: true
    },

    title: {
      type: String,
      required: true
    },

    description: String,

    date: {
      type: Date,
      required: true,
      index: true
    },

    status: {
      type: String,
      enum: ["ongoing", "upcoming", "completed"],
      default: "upcoming",
      index: true
    },

    eventType: {
      type: String,
      enum: ["main", "post"],
      default: "post",
      index: true
    },

    images: {
      type: [imageSchema],
      default: []
    },

    // --- Engagement ---
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    likeCount: { type: Number, default: 0, min: 0, index: true },

    tags: { type: [String], default: [] },

    // --- Registration (main events only) ---
    venue: String,

    registrationOpen: { type: Boolean, default: true },

    capacity: { type: Number, default: 0, min: 0 }, // 0 = unlimited

    registrationCount: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

// The posts feed sorts newest-first across every club.
eventSchema.index({ eventType: 1, date: -1 });

// Keep likeCount in sync whenever the likes array is set directly.
eventSchema.pre("save", function syncLikeCount(next) {
  if (this.isModified("likes")) {
    this.likeCount = this.likes.length;
  }
  next();
});

const Event = mongoose.model("Event", eventSchema);

export default Event;
