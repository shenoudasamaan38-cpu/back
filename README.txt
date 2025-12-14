
مشروع: shenoudacontrol (نسخة كاملة جاهزة للتجربة)
-----------------------------------------------
محتويات الحزمة:
- server.js : خادم Express مع REST API (articles, books, meetings) وتخزين على ملفات JSON
- public/ : الموقع العام (index.html, view.html, css, js)
- admin/ : لوحة تحكم منفصلة (login.html, dashboard.html, admin.js)
- data/ : ملفات JSON لتخزين المحتوى
- uploads/ : الملفات المرفوعة (صور وPDF) الفارغ حتى ترفع ملفات من اللوحة
- package.json : تعريف الاعتماديات

تشغيل محلي:
1. تأكد ان Node.js مثبت.
2. افتح التيرمنال داخل المجلد shenoudacontrol (المجلد اللي هتفك فيه الحزمة)
3. نفذ: npm install
4. ثم: npm start
5. افتح المتصفح: http://localhost:3000  (الموقع)
   - لوحة التحكم: http://localhost:3000/admin/login.html
   - تسجيل دخول تجريبي: admin / admin123

ملاحظة امنية:
- تسجيل الدخول تجريبي (admin / admin123). لتأمين حقيقي استخدم قاعدة بيانات وكلمات مشفّرة.
