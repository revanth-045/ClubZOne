import mongoose from "mongoose";

const registrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true
    },

    club: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Club",
      required: true,
      index: true
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    fullName: { type: String, required: true, trim: true },

    email: { type: String, required: true, trim: true, lowercase: true },

    phone: { type: String, required: true, trim: true },

    rollNumber: { type: String, required: true, trim: true, uppercase: true },

    department: { type: String, required: true, trim: true },

    year: {
      type: String,
      enum: ["1", "2", "3", "4"],
      required: true
    },

    teamName: { type: String, trim: true },

    note: { type: String, trim: true, maxlength: 500 },

    status: {
      type: String,
      enum: ["confirmed", "cancelled", "waitlisted"],
      default: "confirmed",
      index: true
    }
  },
  { timestamps: true }
);

// One live registration per user per event.
registrationSchema.index({ event: 1, user: 1 }, { unique: true });

const Registration = mongoose.model("Registration", registrationSchema);

export default Registration;
