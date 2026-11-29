import "dotenv/config";
import { Bot } from "grammy";

const bot = new Bot(
  `${
    typeof process.env.BOT == "string"
      ? process.env.BOT
      : () => {
          new Error("dont have token");
        }
  }`,
);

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
bot.command("call", (ctx) => {
  if (USERS.size === 0) return ctx.reply("Поки нікого не знаю 🤷");
  const bigMessage = [...USERS].map(e => "@" + e).reduce((str = " ", e) => str + String(e + " "));
  for (let i = 3; i != 0; i--) {
    ctx.reply(bigMessage);
  }
});
bot.start();
