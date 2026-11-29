import "dotenv/config";
import { Bot } from "grammy";
import express from "express";

const token = process.env.BOT;
if (!token) {
  throw new Error("Missing BOT token in environment variables");
}

const bot = new Bot(token);
const USERS = new Set<string>();

bot.command("start", (ctx) => ctx.reply("Welcome! Up and running."));

bot.on("message", async (ctx, next) => {
  const user = ctx.from;
  if (!user || user.is_bot || !user.username) return;
  if (!USERS.has(user.username)) USERS.add(user.username);
  await next();
});

bot.on("message:left_chat_member", (ctx) => {
  const left = ctx.message.left_chat_member;
  if (left.username) USERS.delete(left.username);
});

bot.command("call", async (ctx) => {
  if (USERS.size === 0) return ctx.reply("Поки нікого не знаю 🤷");
  const bigMessage = [...USERS].map((e) => "@" + e).join(" ");
  for (let i = 3; i > 0; i--) {
    await ctx.reply(bigMessage);
  }
});

// Start Express server on the host's assigned PORT
const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("Bot is alive!");
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  startTimer();
});

// Keep-alive HTTPS ping function
function startTimer() {
  // Render provides RENDER_EXTERNAL_URL automatically; otherwise set APP_URL in .env
  const url = process.env.RENDER_EXTERNAL_URL || process.env.APP_URL;

  if (!url) {
    console.warn("No APP_URL or RENDER_EXTERNAL_URL set. Keep-alive ping disabled.");
    return;
  }

  // Ping every 9 minutes (540,000 ms) to prevent 15-minute sleep
  setInterval(async () => {
    try {
      const response = await fetch(url);
      console.log(`Keep-alive ping to ${url}: ${response.status}`);
    } catch (error) {
      console.error("Keep-alive ping failed:", error);
    }
  }, 540_000);
}

bot.start();
