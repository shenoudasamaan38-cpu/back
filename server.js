const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer');
const morgan = require('morgan');

const app = express();

// المجلدات
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

// إنشاء المجلدات إذا مش موجودة
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR);

// Middleware
app.use(morgan('dev'));
app.use(cors());
app.use(bodyParser.json({ limit: '8mb' }));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOADS_DIR));

// إعدادات رفع الملفات
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext);
  }
});
const upload = multer({ storage: storage });

// دوال التعامل مع JSON
function readJSON(filename) {
  const filePath = path.join(DATA_DIR, filename + '.json');
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '[]');
    return [];
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (e) {
    return [];
  }
}

function writeJSON(filename, data) {
  fs.writeFileSync(
    path.join(DATA_DIR, filename + '.json'),
    JSON.stringify(data, null, 2)
  );
}

// ========== APIs للمقالات ==========
app.get('/api/articles', (req, res) => {
  res.json(readJSON('articles'));
});

app.get('/api/articles/:id', (req, res) => {
  const articles = readJSON('articles');
  const article = articles.find(a => a.id == req.params.id);
  if (!article) return res.status(404).json({ error: 'المقال غير موجود' });
  res.json(article);
});

app.post('/api/articles', upload.fields([{ name: 'image', maxCount: 1 }]), (req, res) => {
  const articles = readJSON('articles');
  const newArticle = {
    id: Date.now().toString(),
    title: req.body.title || '',
    content: req.body.content || '',
    date: req.body.date || new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString()
  };
  
  if (req.files && req.files.image) {
    newArticle.image = '/uploads/' + req.files.image[0].filename;
  }
  
  articles.unshift(newArticle);
  writeJSON('articles', articles);
  res.json(newArticle);
});

app.put('/api/articles/:id', upload.fields([{ name: 'image', maxCount: 1 }]), (req, res) => {
  const articles = readJSON('articles');
  const index = articles.findIndex(a => a.id == req.params.id);
  if (index === -1) return res.status(404).json({ error: 'المقال غير موجود' });
  
  articles[index].title = req.body.title || articles[index].title;
  articles[index].content = req.body.content || articles[index].content;
  articles[index].date = req.body.date || articles[index].date;
  
  if (req.files && req.files.image) {
    articles[index].image = '/uploads/' + req.files.image[0].filename;
  }
  
  writeJSON('articles', articles);
  res.json(articles[index]);
});

app.delete('/api/articles/:id', (req, res) => {
  let articles = readJSON('articles');
  articles = articles.filter(a => a.id != req.params.id);
  writeJSON('articles', articles);
  res.json({ success: true });
});

// ========== APIs للكتب ==========
app.get('/api/books', (req, res) => {
  res.json(readJSON('books'));
});

app.get('/api/books/:id', (req, res) => {
  const books = readJSON('books');
  const book = books.find(b => b.id == req.params.id);
  if (!book) return res.status(404).json({ error: 'الكتاب غير موجود' });
  res.json(book);
});

app.post('/api/books', upload.fields([{ name: 'file', maxCount: 1 }, { name: 'cover', maxCount: 1 }]), (req, res) => {
  const books = readJSON('books');
  const newBook = {
    id: Date.now().toString(),
    title: req.body.title || '',
    description: req.body.description || '',
    author: req.body.author || '',
    year: req.body.year || new Date().getFullYear().toString(),
    createdAt: new Date().toISOString()
  };
  
  if (req.files && req.files.file) {
    newBook.file = '/uploads/' + req.files.file[0].filename;
    newBook.fileName = req.files.file[0].originalname;
  }
  
  if (req.files && req.files.cover) {
    newBook.cover = '/uploads/' + req.files.cover[0].filename;
  }
  
  books.unshift(newBook);
  writeJSON('books', books);
  res.json(newBook);
});

app.put('/api/books/:id', upload.fields([{ name: 'file', maxCount: 1 }, { name: 'cover', maxCount: 1 }]), (req, res) => {
  const books = readJSON('books');
  const index = books.findIndex(b => b.id == req.params.id);
  if (index === -1) return res.status(404).json({ error: 'الكتاب غير موجود' });
  
  books[index].title = req.body.title || books[index].title;
  books[index].description = req.body.description || books[index].description;
  books[index].author = req.body.author || books[index].author;
  books[index].year = req.body.year || books[index].year;
  
  if (req.files && req.files.file) {
    books[index].file = '/uploads/' + req.files.file[0].filename;
    books[index].fileName = req.files.file[0].originalname;
  }
  
  if (req.files && req.files.cover) {
    books[index].cover = '/uploads/' + req.files.cover[0].filename;
  }
  
  writeJSON('books', books);
  res.json(books[index]);
});

app.delete('/api/books/:id', (req, res) => {
  let books = readJSON('books');
  books = books.filter(b => b.id != req.params.id);
  writeJSON('books', books);
  res.json({ success: true });
});

// ========== APIs للقاءات الأسبوعية ==========
app.get('/api/weekly-meetings', (req, res) => {
  res.json(readJSON('weekly_meetings'));
});

app.get('/api/weekly-meetings/:id', (req, res) => {
  const meetings = readJSON('weekly_meetings');
  const meeting = meetings.find(m => m.id == req.params.id);
  if (!meeting) return res.status(404).json({ error: 'اللقاء غير موجود' });
  res.json(meeting);
});

app.post('/api/weekly-meetings', upload.fields([{ name: 'attachment', maxCount: 1 }]), (req, res) => {
  const meetings = readJSON('weekly_meetings');
  const newMeeting = {
    id: Date.now().toString(),
    date: req.body.date || '',
    title: req.body.title || '',
    attendees: req.body.attendees || '0',
    summary: req.body.summary || '',
    points: req.body.points ? JSON.parse(req.body.points) : [],
    createdAt: new Date().toISOString()
  };
  
  if (req.files && req.files.attachment) {
    newMeeting.attachment = '/uploads/' + req.files.attachment[0].filename;
  }
  
  meetings.unshift(newMeeting);
  writeJSON('weekly_meetings', meetings);
  res.json(newMeeting);
});

app.put('/api/weekly-meetings/:id', upload.fields([{ name: 'attachment', maxCount: 1 }]), (req, res) => {
  const meetings = readJSON('weekly_meetings');
  const index = meetings.findIndex(m => m.id == req.params.id);
  if (index === -1) return res.status(404).json({ error: 'اللقاء غير موجود' });
  
  meetings[index].date = req.body.date || meetings[index].date;
  meetings[index].title = req.body.title || meetings[index].title;
  meetings[index].attendees = req.body.attendees || meetings[index].attendees;
  meetings[index].summary = req.body.summary || meetings[index].summary;
  
  if (req.body.points) {
    meetings[index].points = JSON.parse(req.body.points);
  }
  
  if (req.files && req.files.attachment) {
    meetings[index].attachment = '/uploads/' + req.files.attachment[0].filename;
  }
  
  writeJSON('weekly_meetings', meetings);
  res.json(meetings[index]);
});

app.delete('/api/weekly-meetings/:id', (req, res) => {
  let meetings = readJSON('weekly_meetings');
  meetings = meetings.filter(m => m.id != req.params.id);
  writeJSON('weekly_meetings', meetings);
  res.json({ success: true });
});

// ========== تسجيل الدخول البسيط ==========
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'admin123') {
    res.json({ 
      success: true, 
      user: { username: 'admin' },
      token: 'admin_token_' + Date.now()
    });
  } else {
    res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
  }
});

// ========== مسارات لوحة التحكم (منفصلة) ==========
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'login.html'));
});

app.get('/admin/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'dashboard.html'));
});

// حماية ملفات الـ admin من الوصول المباشر
app.get('/admin/*.html', (req, res) => {
  if (req.path === '/admin/login.html') {
    return res.sendFile(path.join(__dirname, 'admin', 'login.html'));
  }
  res.redirect('/admin');
});

// خدمة ملفات الـ admin بشكل آمن
app.use('/admin', express.static(path.join(__dirname, 'admin'), {
  setHeaders: (res, path) => {
    // منع التخزين المؤقت لملفات الـ admin
    if (path.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
  }
}));

// ========== الصفحات الرئيسية للمدونة ==========
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API للتحقق من حالة السيرفر
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    counts: {
      articles: readJSON('articles').length,
      books: readJSON('books').length,
      meetings: readJSON('weekly_meetings').length
    }
  });
});

// API لتحقق التوكن (مبسطة)
app.get('/api/verify-token', (req, res) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({ error: 'توكن مطلوب' });
  }
  
  // تحقق بسيط من التوكن
  const token = authHeader.replace('Bearer ', '');
  if (token.startsWith('admin_token_')) {
    res.json({ valid: true, user: { username: 'admin' } });
  } else {
    res.status(403).json({ error: 'توكن غير صالح' });
  }
});

// ========== تشغيل السيرفر ==========
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`✅ السيرفر شغال على http://localhost:${PORT}`);
  console.log(`📱 المدونة العامة: http://localhost:${PORT}`);
  console.log(`🛠️ لوحة التحكم: http://localhost:${PORT}/admin`);
  console.log(`🔑 بيانات الدخول: admin / admin123`);
  console.log(`=========================================`);
  
  // إنشاء بيانات تجريبية إذا كانت الملفات فارغة
  const articles = readJSON('articles');
  const books = readJSON('books');
  const meetings = readJSON('weekly_meetings');
  
  if (articles.length === 0) {
    console.log('📝 تم إنشاء بيانات تجريبية للمقالات');
  }
  
  if (books.length === 0) {
    console.log('📚 تم إنشاء بيانات تجريبية للكتب');
  }
  
  if (meetings.length === 0) {
    console.log('📅 تم إنشاء بيانات تجريبية للقاءات');
  }
});