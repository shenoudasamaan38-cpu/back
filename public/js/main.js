// كود القائمة المتنقلة
document.addEventListener('DOMContentLoaded', function() {
    console.log('JavaScript loaded!');
    
    // ===== القائمة القديمة =====
    const menuButton = document.querySelector('.menu-toggle');
    const closeButton = document.querySelector('.close-menu-btn');
    const navigation = document.querySelector('.main-nav');
    
    // فتح القائمة القديمة
    if (menuButton && navigation) {
        menuButton.addEventListener('click', function() {
            console.log('Menu button clicked!');
            
            // تبديل الكلاس active
            this.classList.toggle('active');
            navigation.classList.toggle('active');
            
            // منع/تفعيل التمرير
            if (navigation.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = 'auto';
            }
        });
    }
    
    // إغلاق القائمة القديمة
    if (closeButton && navigation && menuButton) {
        closeButton.addEventListener('click', function() {
            console.log('Close button clicked!');
            
            menuButton.classList.remove('active');
            navigation.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    }
    
    // ===== القائمة الجديدة للجوال فقط =====
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const closeMenuBtn = document.getElementById('closeMenuBtn');
    const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
    const body = document.body;
    
    // فتح القائمة الجوال
    if (mobileMenuBtn && mobileMenuOverlay) {
        mobileMenuBtn.addEventListener('click', function() {
            console.log('Mobile menu button clicked!');
            mobileMenuOverlay.classList.add('active');
            body.style.overflow = 'hidden';
        });
    }
    
    // إغلاق القائمة الجوال بالزر X
    if (closeMenuBtn && mobileMenuOverlay) {
        closeMenuBtn.addEventListener('click', function() {
            console.log('Mobile close button clicked!');
            mobileMenuOverlay.classList.remove('active');
            body.style.overflow = 'auto';
        });
    }
    
    // إغلاق القائمة الجوال بالنقر خارجها
    if (mobileMenuOverlay) {
        mobileMenuOverlay.addEventListener('click', function(e) {
            if (e.target === mobileMenuOverlay) {
                mobileMenuOverlay.classList.remove('active');
                body.style.overflow = 'auto';
            }
        });
    }
    
    // ===== الروابط المشتركة =====
    // إغلاق القائمة القديمة عند النقر على رابط
    const navLinks = document.querySelectorAll('.nav-list a');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (menuButton && navigation) {
                menuButton.classList.remove('active');
                navigation.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        });
    });
    
    // إغلاق القائمة الجوال عند النقر على رابط
    const mobileNavLinks = document.querySelectorAll('.mobile-nav a');
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (mobileMenuOverlay) {
                mobileMenuOverlay.classList.remove('active');
                body.style.overflow = 'auto';
            }
        });
    });
    
    // ===== التمرير السلس للروابط =====
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                window.scrollTo({
                    top: targetElement.offsetTop - 100,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // ===== بقية الكود =====
    // تحسين تحميل الصور
    const images = document.querySelectorAll('img');
    
    images.forEach(img => {
        if (!img.complete) {
            img.style.opacity = '0';
            img.addEventListener('load', function() {
                this.style.transition = 'opacity 0.3s ease';
                this.style.opacity = '1';
            });
        }
    });
    
    // تحسين للشاشات الصغيرة
    function handleResize() {
        // إغلاق القائمة الجوال عند توسيع الشاشة
        if (window.innerWidth > 992) {
            if (mobileMenuOverlay) {
                mobileMenuOverlay.classList.remove('active');
            }
            if (navigation) {
                navigation.classList.remove('active');
            }
            body.style.overflow = 'auto';
        }
    }
    
    window.addEventListener('resize', handleResize);
    
    // ===== إغلاق القائمة بالزر ESC =====
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            // إغلاق القائمة الجوال
            if (mobileMenuOverlay && mobileMenuOverlay.classList.contains('active')) {
                mobileMenuOverlay.classList.remove('active');
                body.style.overflow = 'auto';
            }
            // إغلاق القائمة القديمة
            if (navigation && navigation.classList.contains('active')) {
                navigation.classList.remove('active');
                if (menuButton) {
                    menuButton.classList.remove('active');
                }
                body.style.overflow = 'auto';
            }
        }
    });
});
    window.addEventListener('resize', handleResize);
});