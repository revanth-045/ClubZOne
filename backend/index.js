import express from 'express';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './lib/db.js';
import authRoutes from './routes/auth.route.js';
import clubRoutes from './routes/club.route.js';
import clubAdminRoutes from './routes/clubadmin.route.js';
import postRoutes from './routes/post.route.js';
import eventRoutes from './routes/event.route.js';
import registrationRoutes from './routes/registration.route.js';
import aiRoutes from './routes/ai.route.js';
import superAdmin from './controllers/superadmin.controller.js';
import { isClaudeEnabled } from './lib/claude.js';

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 8000;

// Allow ANY localhost port during development
app.use(cors({
  origin: true,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
}));

app.use(express.json());
app.use(cookieParser());

app.use((req, res, next) => {
  console.log(`${req.method} ${req.path} - Origin: ${req.get('Origin')}`);
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/club", clubRoutes);
app.use("/api/clubadmin", clubAdminRoutes);
app.use("/api/clubs", superAdmin);
app.use("/api/posts", postRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/ai", aiRoutes);

app.get("/api/ping", (req, res) => res.json({ message: "OK" }));

app.listen(PORT, () => {
    console.log(`Server started at ${PORT}`);
    console.log(
      `AI assistant: ${isClaudeEnabled() ? "Claude generation enabled" : "retrieval-only (set ANTHROPIC_API_KEY for full RAG)"}`
    );
});
