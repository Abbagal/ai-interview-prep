const { join } = require("path")

// Keep Puppeteer's Chrome download inside this project
module.exports = {
    cacheDirectory: join(__dirname, ".cache", "puppeteer"),
}
