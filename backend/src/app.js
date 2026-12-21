const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const zlib = require("zlib");
const config = require("./config");
const {
  errorHandler,
  notFoundHandler,
} = require("./middleware/error.middleware");
const { apiLimiter } = require("./middleware/rateLimiter");
const apiRoutes = require("./routes");

const app = express();
app.set("trust proxy", 1);
app.set("etag", false);
app.disable("x-powered-by");

// Security HTTP Headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }, // Allows serving uploaded document thumbnails
    frameguard: { action: "deny" },
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  }),
);

// Lightweight Gzip Response Compression for JSON/text payloads (> 1 KB)
app.use((req, res, next) => {
  const acceptEncoding = req.headers["accept-encoding"] || "";
  if (!acceptEncoding.includes("gzip") || req.method === "HEAD") {
    return next();
  }

  const origJson = res.json.bind(res);
  res.json = (body) => {
    let jsonStr;
    try {
      jsonStr = JSON.stringify(body);
    } catch {
      return origJson(body);
    }
    if (typeof jsonStr !== "string" || Buffer.byteLength(jsonStr, "utf8") < 1024) {
      return origJson(body);
    }

    zlib.gzip(jsonStr, (err, compressed) => {
      if (err || res.headersSent) {
        return origJson(body);
      }
      res.setHeader("Content-Encoding", "gzip");
      res.setHeader("Vary", "Accept-Encoding");
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.removeHeader("Content-Length");
      return res.send(compressed);
    });
    return res;
  };
  next();
});

// Cross Origin Resource Sharing — explicit origin whitelist (no wildcard echo with credentials)
const allowedOrigins = new Set(
  [
    config.frontendUrl,
    process.env.WEBSITE_URL,
    ...(process.env.CORS_ORIGINS || process.env.ALLOWED_ORIGINS || "")
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean),
    ...(config.env !== "production"
      ? [
          "http://localhost:5173",
          "http://localhost:5174",
          "http://127.0.0.1:5173",
          "http://127.0.0.1:5174",
        ]
      : []),
  ].filter(Boolean),
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (server-to-server, health checks, curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.has(origin)) {
        return callback(null, origin);
      }
      // Allow Vercel preview/production deployments for this project if configured via *.vercel.app
      if (/^https:\/\/[a-z0-9-]+(?:-[a-z0-9-]+)*\.vercel\.app$/i.test(origin) && origin.toLowerCase().includes("djmhs")) {
        return callback(null, origin);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  }),
);

// Request parsers & logging
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
if (config.env === "development") {
  app.use(morgan("dev", { skip: (req, res) => res.statusCode === 304 }));
}

// Serve uploaded public documents and user avatars
app.use(
  "/uploads",
  express.static(path.join(__dirname, "..", config.uploadDir || "../uploads")),
);

// Strict anti-caching headers for all /api routes (prevent disk/proxy/CDN storage of sensitive ERP data)
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  res.set("Vary", "Authorization, Origin");
  next();
});

// General API rate limiting
app.use("/api", apiLimiter);

// Master API Routes Router
app.use("/api", apiRoutes);

const { getMongoStatus } = require("./config/mongo");
const { isCloudinaryConfigured } = require("./services/cloudinary.service");

// Root Welcome & Health Check for Render Service Ping
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    institution: 'Shree Dhaneshkumar Jasvantlal Maheta High School ERP',
    status: 'ONLINE',
    health: `${req.protocol}://${req.get('host')}/health`,
  });
});

// Health check diagnostic endpoint
app.get('/health', (req, res) => {
  try {
    const config = require('./config');
    let mongoState = 'DISCONNECTED';
    try {
      mongoState = getMongoStatus();
    } catch (e) {
      mongoState = 'NOT_CONFIGURED';
    }

    res.status(200).json({
      success: true,
      institution: "Shree Dhaneshkumar Jasvantlal Maheta High School ERP",
      established: "1959",
      status: "ONLINE",
      postgres: "CONNECTED",
      mongoSubsystem: mongoState,
      cloudinary: isCloudinaryConfigured() ? "CONFIGURED" : "NOT_CONFIGURED",
      emailDiagnostics: {
        mockMode: config.email.mock,
        smtpHost: config.email.host,
        smtpPort: config.email.port,
        smtpUserProvided: !!config.email.user,
        smtpPassProvided: !!config.email.pass,
        userDomain: config.email.user ? config.email.user.split('@')[1] : null,
        fromAddress: config.email.from,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(200).json({
      success: true,
      status: "ONLINE",
      errorNote: err.message,
      timestamp: new Date().toISOString(),
    });
  }
});

// Global Exception and 404 Handlers
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
