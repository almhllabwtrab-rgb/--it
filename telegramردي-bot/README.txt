خطوات التشغيل
1) BotFather: أنشئ بوت وخذ التوكن، ثم فعّل Business Mode: /mybots > Bot Settings > Business Mode
2) تيلجرام: الإعدادات > Telegram Business > Chatbots > اختر البوت (لازم حسابك Premium)
   وأعطه صلاحية "الرد على الرسائل" و"قراءة الرسائل".
3) افتح محادثة مع البوت وأرسل /start (حتى يقدر يرسل لك الإشعارات).
4) ارفع كل الملفات إلى مستودع GitHub (الملف المخفي .github/workflows/run-bot.yml لازم يكون بنفس المسار؛
   إذا ما ظهر عندك أنشئه يدويًا: Add file > Create new file واكتب المسار .github/workflows/run-bot.yml
   والصق محتوى run-bot.yml الموجود بجانب هذا الملف).
5) المستودع > Settings > Secrets and variables > Actions > New repository secret:
   BOT_TOKEN = توكن البوت
   ADMIN_ID  = رقم حسابك (من @userinfobot)
6) تبويب Actions > Run Telegram Bot > Run workflow.

أوامر لك في محادثة البوت: /on  /off  /status
