import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

/**
 * Optional auth: populates req.user when a valid cookie is present, but never
 * blocks the request. Used by public read routes that render personalised bits
 * (e.g. "did I already like this post?").
 */
export const attachUser = async (req, _res, next) => {
  try {
    const token = req.cookies?.jwt;
    if (!token) return next();

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select("-password");
    if (user) req.user = user;
  } catch {
    // Anonymous visitor or stale cookie — carry on unauthenticated.
  }
  next();
};
