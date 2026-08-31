import jwt from "jsonwebtoken"

export const generateToken = (user, res) => {
    const token = jwt.sign(
        { 
            userId: user._id,
            role: user.role   // <-- add role here
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );

    // In production the frontend and API sit on different origins, so the
    // cookie has to be SameSite=None + Secure. Locally it must stay Lax so it
    // survives plain-http requests from the Vite dev server.
    const isProd = process.env.NODE_ENV === "production";

    res.cookie("jwt", token, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: isProd ? "None" : "Lax",
        secure: isProd
    });

    return token;
};
