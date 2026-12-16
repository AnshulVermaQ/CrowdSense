import "dotenv/config";
import bcrypt from "bcryptjs";
import cors from "cors";
import express from "express";
import http from "node:http";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import {
  demographics,
  dwellTime,
  entries,
  footfall,
  getVenues,
  liveOccupancy,
  makeAlert,
  occupancy,
} from "./data.js";

const port = Number(process.env.PORT || 4000);
const origin = process.env.CLIENT_ORIGIN || "http://localhost:8080";
const secret = process.env.JWT_SECRET || "development-only-secret-change-me";
const users = [
  {
    id: "user-1",
    email: "test@test.com",
    name: "Test User",
    passwordHash: bcrypt.hashSync("1234567890", 10),
  },
  {
    id: "user-2",
    email: "dummy@example.com",
    name: "Demo User",
    passwordHash: bcrypt.hashSync("1234567890", 10),
  },
];

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin, methods: ["GET", "POST"] } });

const allowedOrigins = [
  "http://localhost:8080",
  "http://localhost:5173",
  ...origin.split(",").map((o) => o.trim().replace(/\/$/, "")),
];

// matches your project's per-deployment URLs
const previewPattern =
  /^https:\/\/crowd-sense-[a-z0-9]+-anshul-vermas-projects-5094b606\.vercel\.app$/;

app.use(
  cors({
    origin: (requestOrigin, callback) => {
      const allowed =
        !requestOrigin ||
        allowedOrigins.includes(requestOrigin) ||
        previewPattern.test(requestOrigin);
      callback(null, allowed);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json({ limit: "32kb" }));

function tokenFor(user) {
  return jwt.sign({ sub: user.id, email: user.email, name: user.name }, secret, {
    expiresIn: "8h",
  });
}

function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ message: "Authentication is required." });
  try {
    req.user = jwt.verify(token, secret);
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

function venueExists(venueId) {
  return getVenues().some((venue) => venue.id === venueId);
}

function requireVenue(req, res, next) {
  if (!venueExists(req.params.venueId))
    return res.status(404).json({ message: "Venue not found." });
  return next();
}

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string")
    return res.status(400).json({ message: "Email and password are required." });
  const user = users.find((candidate) => candidate.email.toLowerCase() === email.toLowerCase());
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    return res.status(401).json({ message: "Invalid email or password." });
  return res.json({
    email: user.email,
    name: user.name,
    token: tokenFor(user),
    createdAt: new Date().toISOString(),
  });
});
app.get("/api/auth/me", requireAuth, (req, res) =>
  res.json({ email: req.user.email, name: req.user.name }),
);
app.get("/api/venues", requireAuth, (_req, res) => res.json(getVenues()));
app.get("/api/venues/:venueId/occupancy", requireAuth, requireVenue, (req, res) =>
  res.json(occupancy(req.params.venueId)),
);
app.get("/api/venues/:venueId/footfall", requireAuth, requireVenue, (req, res) =>
  res.json(footfall(req.params.venueId)),
);
app.get("/api/venues/:venueId/dwell-time", requireAuth, requireVenue, (req, res) =>
  res.json(dwellTime(req.params.venueId)),
);
app.get("/api/venues/:venueId/demographics", requireAuth, requireVenue, (req, res) =>
  res.json(demographics(req.params.venueId)),
);
app.get("/api/venues/:venueId/alerts", requireAuth, requireVenue, (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 8, 1), 50);
  return res.json(Array.from({ length: limit }, () => makeAlert(req.params.venueId)));
});
app.get("/api/entries", requireAuth, (req, res) => {
  const { search = "", gender = "All", status = "All", from = "", to = "" } = req.query;
  const page = Math.max(Number(req.query.page) || 1, 1);
  const pageSize = Math.min(Math.max(Number(req.query.pageSize) || 10, 1), 100);
  const query = String(search).trim().toLowerCase();
  const filtered = entries().filter(
    (entry) =>
      (!query || entry.name.toLowerCase().includes(query)) &&
      (gender === "All" || entry.gender === gender) &&
      (status === "All" || entry.status === status) &&
      (!from || entry.entryTime.slice(0, 10) >= from) &&
      (!to || entry.entryTime.slice(0, 10) <= to),
  );
  return res.json({
    items: filtered.slice((page - 1) * pageSize, page * pageSize),
    total: filtered.length,
    page,
    pageSize,
  });
});

io.on("connection", (socket) => {
  const venue = getVenues()[0];
  if (!venue) return;
  socket.emit("live_occupancy", {
    siteId: venue.id,
    occupancy: liveOccupancy.get(venue.id) ?? 0,
    timestamp: new Date().toISOString(),
  });
});
setInterval(() => {
  const venue = getVenues()[0];
  if (!venue) return;
  const current = liveOccupancy.get(venue.id) ?? 0;
  const next = Math.max(0, Math.min(1500, current + Math.floor(Math.random() * 41) - 20));
  liveOccupancy.set(venue.id, next);
  io.emit("live_occupancy", {
    siteId: venue.id,
    occupancy: next,
    timestamp: new Date().toISOString(),
  });
  if (Math.random() < 0.6) {
    const alert = makeAlert(venue.id);
    io.emit("alert", {
      ...alert,
      action: alert.kind,
      siteId: venue.id,
    });
  }
}, 5000).unref();

if (!process.env.VERCEL) {
  server.listen(port, () =>
    console.log(`Crowd Management API listening on http://localhost:${port}`),
  );
}

export { app, io, server };
export default server;
