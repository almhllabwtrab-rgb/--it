// لا تعدّل هنا شيء: التوكن والـ ID يجيان من GitHub Secrets
module.exports = {
  BOT_TOKEN: process.env.BOT_TOKEN,
  ADMIN_ID: Number(process.env.ADMIN_ID),
  COOLDOWN_MS: 20 * 60 * 1000,   // 20 دقيقة لكل شخص
  TIMEZONE: 'Asia/Aden',         // توقيت اليمن
};
