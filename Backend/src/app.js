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
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}))

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")


/* using all the routes here */
app.use("/api", apiLimiter)
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)



module.exports = app