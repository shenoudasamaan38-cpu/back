// نظام لوحة تحكم SHENOUDACONTROL

// ===== تحقق من تسجيل الدخول =====
// تحقق إذا كان المستخدم مسجل الدخول
async function checkLogin() {
    const token = localStorage.getItem('admin_token');
    const currentPage = window.location.pathname;
    
    // إذا كان في صفحة login، ما تحولوش
    if (currentPage.includes('login.html')) {
        return;
    }
    
    // إذا مش مسجل دخول، حول لصفحة login
    if (!token) {
        window.location.href = '/admin/login.html';
        return;
    }
    
    // تحقق من صحة التوكن (اختياري)
    try {
        const response = await fetch('/api/verify-token', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            localStorage.removeItem('admin_token');
            window.location.href = '/admin/login.html';
        }
    } catch (error) {
        // إذا السيرفر مش شغال، سيب المستخدم يكمل
        console.log('Server not responding, continuing...');
    }
}

// استدعاء التحقق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', checkLogin);

const API_BASE = 'http://localhost:3000/api';
let currentEditingId = null;
let currentEditingType = null;

// ===== دوال التحميل الأساسية =====

// تحميل المقالات
async function loadArticles() {
    try {
        const response = await fetch(`${API_BASE}/articles`);
        const articles = await response.json();
        
        const container = document.getElementById('articlesList');
        const countSpan = document.getElementById('articlesCount');
        
        countSpan.textContent = `(${articles.length})`;
        
        if (articles.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #7f8c8d;">لا توجد مقالات</p>';
            return;
        }
        
        let html = '<div style="display: grid; gap: 15px;">';
        articles.forEach(article => {
            html += `
                <div style="border: 1px solid #ddd; padding: 15px; border-radius: 8px; background: #f9f9f9;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                        <div style="flex: 1;">
                            <h4 style="margin: 0 0 5px 0; color: #2c3e50;">${article.title}</h4>
                            <div style="display: flex; gap: 15px; color: #7f8c8d; font-size: 14px;">
                                <span><i class="far fa-calendar"></i> ${article.date}</span>
                                ${article.image ? '<span><i class="fas fa-image"></i> يوجد صورة</span>' : ''}
                            </div>
                            ${article.content ? `<p style="margin-top: 10px; color: #555;">${article.content.substring(0, 100)}...</p>` : ''}
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <button onclick="editItem('articles', '${article.id}')" class="edit-btn" style="background: #3498db; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer;">
                                <i class="fas fa-edit"></i> تعديل
                            </button>
                            <button onclick="deleteItem('articles', '${article.id}')" class="delete-btn" style="background: #e74c3c; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer;">
                                <i class="fas fa-trash"></i> حذف
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        container.innerHTML = html;
    } catch (error) {
        console.error('Error loading articles:', error);
        document.getElementById('articlesList').innerHTML = '<p style="color: #e74c3c;">خطأ في تحميل المقالات</p>';
    }
}

// تحميل الكتب
async function loadBooks() {
    try {
        const response = await fetch(`${API_BASE}/books`);
        const books = await response.json();
        
        const container = document.getElementById('booksList');
        const countSpan = document.getElementById('booksCount');
        
        countSpan.textContent = `(${books.length})`;
        
        if (books.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #7f8c8d;">لا توجد كتب</p>';
            return;
        }
        
        let html = '<div style="display: grid; gap: 15px;">';
        books.forEach(book => {
            html += `
                <div style="border: 1px solid #ddd; padding: 15px; border-radius: 8px; background: #f9f9f9;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                        <div style="flex: 1;">
                            <h4 style="margin: 0 0 5px 0; color: #2c3e50;">${book.title}</h4>
                            <div style="display: flex; gap: 15px; color: #7f8c8d; font-size: 14px;">
                                ${book.author ? `<span><i class="fas fa-user"></i> ${book.author}</span>` : ''}
                                ${book.year ? `<span><i class="far fa-calendar"></i> ${book.year}</span>` : ''}
                                ${book.file ? '<span><i class="fas fa-file-pdf"></i> PDF</span>' : ''}
                            </div>
                            ${book.description ? `<p style="margin-top: 10px; color: #555;">${book.description.substring(0, 100)}...</p>` : ''}
                            ${book.file ? `<p style="margin-top: 5px; font-size: 14px;"><a href="${book.file}" target="_blank" style="color: #3498db;"><i class="fas fa-download"></i> ${book.fileName || 'تحميل الكتاب'}</a></p>` : ''}
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <button onclick="editItem('books', '${book.id}')" class="edit-btn" style="background: #3498db; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer;">
                                <i class="fas fa-edit"></i> تعديل
                            </button>
                            <button onclick="deleteItem('books', '${book.id}')" class="delete-btn" style="background: #e74c3c; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer;">
                                <i class="fas fa-trash"></i> حذف
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        container.innerHTML = html;
    } catch (error) {
        console.error('Error loading books:', error);
        document.getElementById('booksList').innerHTML = '<p style="color: #e74c3c;">خطأ في تحميل الكتب</p>';
    }
}

// تحميل اللقاءات الأسبوعية
async function loadWeeklyMeetings() {
    try {
        const response = await fetch(`${API_BASE}/weekly-meetings`);
        const meetings = await response.json();
        
        const container = document.getElementById('meetingsList');
        const countSpan = document.getElementById('meetingsCount');
        
        countSpan.textContent = `(${meetings.length})`;
        
        if (meetings.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #7f8c8d;">لا توجد لقاءات</p>';
            return;
        }
        
        let html = '<div style="display: grid; gap: 15px;">';
        meetings.forEach(meeting => {
            html += `
                <div style="border: 1px solid #ddd; padding: 15px; border-radius: 8px; background: #f9f9f9;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                        <div style="flex: 1;">
                            <h4 style="margin: 0 0 5px 0; color: #2c3e50;">${meeting.title}</h4>
                            <div style="display: flex; gap: 15px; color: #7f8c8d; font-size: 14px;">
                                <span><i class="far fa-calendar"></i> ${meeting.date}</span>
                                <span><i class="fas fa-users"></i> ${meeting.attendees} شخص</span>
                            </div>
                            ${meeting.summary ? `<p style="margin-top: 10px; color: #555;">${meeting.summary.substring(0, 100)}...</p>` : ''}
                            ${meeting.points && meeting.points.length > 0 ? `
                                <div style="margin-top: 10px;">
                                    <strong style="font-size: 14px;">النقاط الرئيسية:</strong>
                                    <ul style="margin: 5px 0 0 20px; font-size: 14px; color: #555;">
                                        ${meeting.points.slice(0, 3).map(point => `<li>${point}</li>`).join('')}
                                        ${meeting.points.length > 3 ? '<li>...</li>' : ''}
                                    </ul>
                                </div>
                            ` : ''}
                            ${meeting.attachment ? `<p style="margin-top: 5px; font-size: 14px;"><a href="${meeting.attachment}" target="_blank" style="color: #3498db;"><i class="fas fa-paperclip"></i> المرفق</a></p>` : ''}
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <button onclick="editItem('weekly-meetings', '${meeting.id}')" class="edit-btn" style="background: #3498db; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer;">
                                <i class="fas fa-edit"></i> تعديل
                            </button>
                            <button onclick="deleteItem('weekly-meetings', '${meeting.id}')" class="delete-btn" style="background: #e74c3c; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer;">
                                <i class="fas fa-trash"></i> حذف
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        container.innerHTML = html;
    } catch (error) {
        console.error('Error loading meetings:', error);
        document.getElementById('meetingsList').innerHTML = '<p style="color: #e74c3c;">خطأ في تحميل اللقاءات</p>';
    }
}

// ===== دوال الإضافة والتعديل =====

// فتح نموذج الإضافة
function openAddForm(type = 'articles') {
    currentEditingId = null;
    currentEditingType = type;
    
    const modal = document.getElementById('addModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalForm = document.getElementById('modalForm');
    
    modalTitle.textContent = 'إضافة جديد';
    
    let formHTML = '';
    
    if (type === 'articles') {
        formHTML = `
            <form id="itemForm" onsubmit="saveItem(event)">
                <input type="hidden" name="type" value="articles">
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">عنوان المقال</label>
                    <input type="text" name="title" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">محتوى المقال</label>
                    <textarea name="content" rows="4" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;"></textarea>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">التاريخ</label>
                    <input type="date" name="date" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">صورة المقال (اختياري)</label>
                    <input type="file" name="image" accept="image/*" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                
                <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px;">
                    <button type="button" onclick="closeModal()" style="padding: 10px 20px; background: #95a5a6; color: white; border: none; border-radius: 4px; cursor: pointer;">إلغاء</button>
                    <button type="submit" style="padding: 10px 20px; background: #2ecc71; color: white; border: none; border-radius: 4px; cursor: pointer;">حفظ</button>
                </div>
            </form>
        `;
    } else if (type === 'books') {
        formHTML = `
            <form id="itemForm" onsubmit="saveItem(event)">
                <input type="hidden" name="type" value="books">
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">عنوان الكتاب</label>
                    <input type="text" name="title" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">المؤلف</label>
                    <input type="text" name="author" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">وصف الكتاب</label>
                    <textarea name="description" rows="3" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;"></textarea>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">سنة النشر</label>
                    <input type="text" name="year" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">ملف الكتاب (PDF)</label>
                    <input type="file" name="file" accept=".pdf" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">صورة الغلاف (اختياري)</label>
                    <input type="file" name="cover" accept="image/*" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                
                <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px;">
                    <button type="button" onclick="closeModal()" style="padding: 10px 20px; background: #95a5a6; color: white; border: none; border-radius: 4px; cursor: pointer;">إلغاء</button>
                    <button type="submit" style="padding: 10px 20px; background: #2ecc71; color: white; border: none; border-radius: 4px; cursor: pointer;">حفظ</button>
                </div>
            </form>
        `;
    } else if (type === 'weekly-meetings') {
        formHTML = `
            <form id="itemForm" onsubmit="saveItem(event)">
                <input type="hidden" name="type" value="weekly-meetings">
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">عنوان اللقاء</label>
                    <input type="text" name="title" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">تاريخ اللقاء</label>
                    <input type="date" name="date" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">عدد الحضور</label>
                    <input type="number" name="attendees" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">ملخص اللقاء</label>
                    <textarea name="summary" rows="3" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;"></textarea>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">النقاط الرئيسية (افصل بينهم بفاصلة)</label>
                    <textarea name="points" placeholder="النقطة الأولى, النقطة الثانية, النقطة الثالثة" rows="3" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;"></textarea>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">ملف مرفق (اختياري)</label>
                    <input type="file" name="attachment" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                </div>
                
                <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px;">
                    <button type="button" onclick="closeModal()" style="padding: 10px 20px; background: #95a5a6; color: white; border: none; border-radius: 4px; cursor: pointer;">إلغاء</button>
                    <button type="submit" style="padding: 10px 20px; background: #2ecc71; color: white; border: none; border-radius: 4px; cursor: pointer;">حفظ</button>
                </div>
            </form>
        `;
    }
    
    modalForm.innerHTML = formHTML;
    modal.style.display = 'block';
}

// تعديل عنصر
async function editItem(type, id) {
    try {
        const response = await fetch(`${API_BASE}/${type}/${id}`);
        const item = await response.json();
        
        currentEditingId = id;
        currentEditingType = type;
        
        const modal = document.getElementById('addModal');
        const modalTitle = document.getElementById('modalTitle');
        const modalForm = document.getElementById('modalForm');
        
        modalTitle.textContent = 'تعديل';
        
        let formHTML = '';
        
        if (type === 'articles') {
            formHTML = `
                <form id="itemForm" onsubmit="saveItem(event)">
                    <input type="hidden" name="type" value="articles">
                    <input type="hidden" name="id" value="${id}">
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">عنوان المقال</label>
                        <input type="text" name="title" value="${item.title || ''}" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">محتوى المقال</label>
                        <textarea name="content" rows="4" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">${item.content || ''}</textarea>
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">التاريخ</label>
                        <input type="date" name="date" value="${item.date || ''}" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">صورة المقال (اختياري)</label>
                        <input type="file" name="image" accept="image/*" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                        ${item.image ? `<p style="margin-top: 5px; font-size: 14px; color: #3498db;">الصورة الحالية: ${item.image.split('/').pop()}</p>` : ''}
                    </div>
                    
                    <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px;">
                        <button type="button" onclick="closeModal()" style="padding: 10px 20px; background: #95a5a6; color: white; border: none; border-radius: 4px; cursor: pointer;">إلغاء</button>
                        <button type="submit" style="padding: 10px 20px; background: #2ecc71; color: white; border: none; border-radius: 4px; cursor: pointer;">حفظ التعديلات</button>
                    </div>
                </form>
            `;
        } else if (type === 'books') {
            formHTML = `
                <form id="itemForm" onsubmit="saveItem(event)">
                    <input type="hidden" name="type" value="books">
                    <input type="hidden" name="id" value="${id}">
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">عنوان الكتاب</label>
                        <input type="text" name="title" value="${item.title || ''}" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">المؤلف</label>
                        <input type="text" name="author" value="${item.author || ''}" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">وصف الكتاب</label>
                        <textarea name="description" rows="3" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">${item.description || ''}</textarea>
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">سنة النشر</label>
                        <input type="text" name="year" value="${item.year || ''}" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">ملف الكتاب (PDF)</label>
                        <input type="file" name="file" accept=".pdf" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                        ${item.file ? `<p style="margin-top: 5px; font-size: 14px; color: #3498db;">الملف الحالي: ${item.fileName || item.file.split('/').pop()}</p>` : ''}
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">صورة الغلاف (اختياري)</label>
                        <input type="file" name="cover" accept="image/*" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                        ${item.cover ? `<p style="margin-top: 5px; font-size: 14px; color: #3498db;">الصورة الحالية: ${item.cover.split('/').pop()}</p>` : ''}
                    </div>
                    
                    <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px;">
                        <button type="button" onclick="closeModal()" style="padding: 10px 20px; background: #95a5a6; color: white; border: none; border-radius: 4px; cursor: pointer;">إلغاء</button>
                        <button type="submit" style="padding: 10px 20px; background: #2ecc71; color: white; border: none; border-radius: 4px; cursor: pointer;">حفظ التعديلات</button>
                    </div>
                </form>
            `;
        } else if (type === 'weekly-meetings') {
            const pointsText = item.points ? item.points.join(', ') : '';
            formHTML = `
                <form id="itemForm" onsubmit="saveItem(event)">
                    <input type="hidden" name="type" value="weekly-meetings">
                    <input type="hidden" name="id" value="${id}">
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">عنوان اللقاء</label>
                        <input type="text" name="title" value="${item.title || ''}" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">تاريخ اللقاء</label>
                        <input type="date" name="date" value="${item.date || ''}" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">عدد الحضور</label>
                        <input type="number" name="attendees" value="${item.attendees || ''}" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">ملخص اللقاء</label>
                        <textarea name="summary" rows="3" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">${item.summary || ''}</textarea>
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">النقاط الرئيسية (افصل بينهم بفاصلة)</label>
                        <textarea name="points" rows="3" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">${pointsText}</textarea>
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: bold;">ملف مرفق (اختياري)</label>
                        <input type="file" name="attachment" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">
                        ${item.attachment ? `<p style="margin-top: 5px; font-size: 14px; color: #3498db;">الملف الحالي: ${item.attachment.split('/').pop()}</p>` : ''}
                    </div>
                    
                    <div style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px;">
                        <button type="button" onclick="closeModal()" style="padding: 10px 20px; background: #95a5a6; color: white; border: none; border-radius: 4px; cursor: pointer;">إلغاء</button>
                        <button type="submit" style="padding: 10px 20px; background: #2ecc71; color: white; border: none; border-radius: 4px; cursor: pointer;">حفظ التعديلات</button>
                    </div>
                </form>
            `;
        }
        
        modalForm.innerHTML = formHTML;
        modal.style.display = 'block';
    } catch (error) {
        console.error('Error loading item for edit:', error);
        alert('خطأ في تحميل البيانات للتعديل');
    }
}

// حفظ العنصر (إضافة أو تعديل)
async function saveItem(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    const type = formData.get('type');
    const id = formData.get('id');
    
    try {
        const url = id ? `${API_BASE}/${type}/${id}` : `${API_BASE}/${type}`;
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            body: formData
        });
        
        if (response.ok) {
            alert(id ? 'تم التعديل بنجاح' : 'تم الإضافة بنجاح');
            closeModal();
            
            // إعادة تحميل القائمة المناسبة
            if (type === 'articles') loadArticles();
            else if (type === 'books') loadBooks();
            else if (type === 'weekly-meetings') loadWeeklyMeetings();
        } else {
            alert('حدث خطأ أثناء الحفظ');
        }
    } catch (error) {
        console.error('Error saving item:', error);
        alert('خطأ في الحفظ');
    }
}

// حذف عنصر
async function deleteItem(type, id) {
    if (!confirm('هل أنت متأكد من الحذف؟ هذا الإجراء لا يمكن التراجع عنه.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/${type}/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('تم الحذف بنجاح');
            
            // إعادة تحميل القائمة المناسبة
            if (type === 'articles') loadArticles();
            else if (type === 'books') loadBooks();
            else if (type === 'weekly-meetings') loadWeeklyMeetings();
        } else {
            alert('حدث خطأ أثناء الحذف');
        }
    } catch (error) {
        console.error('Error deleting item:', error);
        alert('خطأ في الحذف');
    }
}

// إغلاق النافذة المنبثقة
function closeModal() {
    document.getElementById('addModal').style.display = 'none';
    currentEditingId = null;
    currentEditingType = null;
}

// إغلاق النافذة عند النقر خارجها
window.onclick = function(event) {
    const modal = document.getElementById('addModal');
    if (event.target === modal) {
        closeModal();
    }
}

// إغلاق النافذة بالزر ESC
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeModal();
    }
});