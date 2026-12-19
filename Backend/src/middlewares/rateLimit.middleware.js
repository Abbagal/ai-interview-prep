const { rateLimit, ipKeyGenerator } = require("express-rate-limit")

const FIFTEEN_MINUTES = 15 * 60 * 1000
const ONE_HOUR = 60 * 60 * 1000

function limitResponse(message) {
    return (req, res, next, options) => {
        res.status(options.statusCode).json({ message })
    }
}

/**
 * Logged-in users are limited per account, so one account cannot get past the
 * limit by changing IP. Other requests fall back to the client IP.
 */
function userOrIpKey(req) {
    return req.user?.id ? `user:${req.user.id}` : ipKeyGenerator(req.ip)
}

/**
 * @description Baseline limit for every /api request.
 */
const apiLimiter = rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: limitResponse("Too many requests, please try again later.")
})

/**
 * @description Strict limit on login/register to slow down brute-force attempts.
 */
const authLimiter = rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: limitResponse("Too many login attempts, please try again after 15 minutes.")
})

/**
 * @description Limit on Gemini + Puppeteer routes, which are slow and cost money per call.
 * Must run after authUser so it can key by user id.
 */
const aiLimiter = rateLimit({
    windowMs: ONE_HOUR,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: userOrIpKey,
    handler: limitResponse("AI generation limit reached, please try again after an hour.")
})

module.exports = { apiLimiter, authLimiter, aiLimiter }
