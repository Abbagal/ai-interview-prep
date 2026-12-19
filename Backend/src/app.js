const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const { apiLimiter } = require("./middlewares/rateLimit.middleware")

const app = express()

// Behind a reverse proxy (Render, Nginx, etc.) set TRUST_PROXY=1 so the rate
// limiter sees the real client IP. Leave it unset otherwise: trusting
// X-Forwarded-For without a proxy lets clients spoof their IP.
if (process.env.TRUST_PROXY) {
    app.set("trust proxy", Number(process.env.TRUST_PROXY))
}

app.use(express.json())
app.use(cookieParser())
// Comma-separated list of allowed browser origins
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map(origin => origin.trim())

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}))

/* health check for the hosting platform; also reports the client IP the app sees, to verify TRUST_PROXY */
app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", clientIp: req.ip })
})

// API responses are per-user: never let a CDN or proxy cache them
app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store")
    next()
})

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")


/* using all the routes here */
app.use("/api", apiLimiter)
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)



module.exports = app