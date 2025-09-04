/**
 * نظام مراقبة أولياء الأمور - JavaScript الرئيسي
 * يحتوي على جميع التفاعلات والحركات المتقدمة
 */

// ===== المتغيرات العامة =====
const ParentMonitoringSystem = {
    // إعدادات الحركات
    animations: {
        duration: 300,
        easing: 'ease-in-out'
    },
    
    // إعدادات الإشعارات
    notifications: {
        autoHide: true,
        hideDelay: 5000
    },
    
    // حالة التطبيق
    state: {
        sidebarCollapsed: false,
        darkMode: false,
        notifications: []
    }
};

// ===== وظائف المساعدة =====
const Utils = {
    // إضافة فئة مع حركة
    addClass: (element, className, delay = 0) => {
        setTimeout(() => {
            element.classList.add(className);
        }, delay);
    },

    // إزالة فئة مع حركة
    removeClass: (element, className, delay = 0) => {
        setTimeout(() => {
            element.classList.remove(className);
        }, delay);
    },

    // تبديل فئة
    toggleClass: (element, className) => {
        element.classList.toggle(className);
    },

    // انتظار انتهاء الحركة
    waitForAnimation: (element) => {
        return new Promise(resolve => {
            const handleAnimationEnd = () => {
                element.removeEventListener('animationend', handleAnimationEnd);
                resolve();
            };
            element.addEventListener('animationend', handleAnimationEnd);
        });
    },

    // تنسيق الأرقام
    formatNumber: (num) => {
        return new Intl.NumberFormat('ar-SA').format(num);
    },

    // تنسيق التاريخ
    formatDate: (date) => {
        return new Intl.DateTimeFormat('ar-SA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(new Date(date));
    }
};

// ===== إدارة الحركات =====
const AnimationManager = {
    // تحريك البطاقات عند التحميل
    animateCards: () => {
        const cards = document.querySelectorAll('.card');
        cards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.6s ease-out';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    },

    // تحريك الإحصائيات
    animateStats: () => {
        const statCards = document.querySelectorAll('.stats-card');
        statCards.forEach((card, index) => {
            const number = card.querySelector('h4');
            if (number) {
                const finalValue = parseInt(number.textContent);
                let currentValue = 0;
                const increment = finalValue / 50;
                const timer = setInterval(() => {
                    currentValue += increment;
                    if (currentValue >= finalValue) {
                        currentValue = finalValue;
                        clearInterval(timer);
                    }
                    number.textContent = Math.floor(currentValue);
                }, 30);
            }
        });
    },

    // تحريك الأزرار عند hover
    setupButtonAnimations: () => {
        const buttons = document.querySelectorAll('.btn');
        buttons.forEach(button => {
            button.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-2px)';
                this.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
            });

            button.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
                this.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
            });
        });
    },

    // تحريك البطاقات عند hover
    setupCardAnimations: () => {
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            card.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-5px)';
                this.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1)';
            });

            card.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
                this.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
            });
        });
    }
};

// ===== إدارة الإشعارات =====
const NotificationManager = {
    // إنشاء إشعار جديد
    create: (message, type = 'info', duration = 5000) => {
        const notification = document.createElement('div');
        notification.className = `alert alert-${type} alert-dismissible fade show notification-toast`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 20px;
            z-index: 9999;
            min-width: 300px;
            opacity: 0;
            transform: translateX(-100%);
            transition: all 0.3s ease-in-out;
        `;

        notification.innerHTML = `
            <div class="d-flex align-items-center">
                <i class="bi bi-${NotificationManager.getIcon(type)} me-2"></i>
                <span>${message}</span>
                <button type="button" class="btn-close ms-auto" data-bs-dismiss="alert"></button>
            </div>
        `;

        document.body.appendChild(notification);

        // تحريك الإشعار للداخل
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);

        // إخفاء الإشعار تلقائياً
        if (duration > 0) {
            setTimeout(() => {
                NotificationManager.hide(notification);
            }, duration);
        }

        return notification;
    },

    // إخفاء الإشعار
    hide: (notification) => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(-100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    },

    // الحصول على أيقونة الإشعار
    getIcon: (type) => {
        const icons = {
            success: 'check-circle',
            warning: 'exclamation-triangle',
            danger: 'x-circle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }
};

// ===== إدارة النماذج =====
const FormManager = {
    // تحسين النماذج
    enhance: () => {
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            FormManager.setupValidation(form);
            FormManager.setupSubmission(form);
        });
    },

    // إعداد التحقق من صحة النماذج
    setupValidation: (form) => {
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                FormManager.validateField(this);
            });

            input.addEventListener('input', function() {
                if (this.classList.contains('is-invalid')) {
                    FormManager.validateField(this);
                }
            });
        });
    },

    // التحقق من صحة حقل واحد
    validateField: (field) => {
        const value = field.value.trim();
        let isValid = true;
        let message = '';

        // التحقق من الحقول المطلوبة
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            message = 'هذا الحقل مطلوب';
        }

        // التحقق من البريد الإلكتروني
        if (field.type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                isValid = false;
                message = 'يرجى إدخال بريد إلكتروني صحيح';
            }
        }

        // التحقق من كلمة المرور
        if (field.type === 'password' && value && value.length < 6) {
            isValid = false;
            message = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
        }

        // تطبيق النتيجة
        if (isValid) {
            field.classList.remove('is-invalid');
            field.classList.add('is-valid');
        } else {
            field.classList.remove('is-valid');
            field.classList.add('is-invalid');
        }

        // عرض رسالة الخطأ
        FormManager.showFieldMessage(field, message, isValid);
        return isValid;
    },

    // عرض رسالة الحقل
    showFieldMessage: (field, message, isValid) => {
        let messageElement = field.parentNode.querySelector('.field-message');
        
        if (!messageElement) {
            messageElement = document.createElement('div');
            messageElement.className = 'field-message';
            field.parentNode.appendChild(messageElement);
        }

        messageElement.textContent = message;
        messageElement.className = `field-message ${isValid ? 'text-success' : 'text-danger'}`;
        messageElement.style.fontSize = '0.875rem';
        messageElement.style.marginTop = '0.25rem';
    },

    // إعداد إرسال النماذج
    setupSubmission: (form) => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // التحقق من صحة جميع الحقول
            const inputs = form.querySelectorAll('input, select, textarea');
            let isFormValid = true;
            
            inputs.forEach(input => {
                if (!FormManager.validateField(input)) {
                    isFormValid = false;
                }
            });

            if (isFormValid) {
                FormManager.submitForm(form);
            } else {
                NotificationManager.create('يرجى تصحيح الأخطاء في النموذج', 'danger');
            }
        });
    },

    // إرسال النموذج
    submitForm: (form) => {
        const submitButton = form.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        
        // تعطيل الزر وإظهار التحميل
        submitButton.disabled = true;
        submitButton.innerHTML = '<i class="bi bi-arrow-clockwise spin me-2"></i>جاري الإرسال...';

        // محاكاة الإرسال (يمكن استبدالها بـ AJAX حقيقي)
        setTimeout(() => {
            // إعادة تفعيل الزر
            submitButton.disabled = false;
            submitButton.textContent = originalText;
            
            // عرض رسالة نجاح
            NotificationManager.create('تم إرسال النموذج بنجاح', 'success');
            
            // إرسال النموذج فعلياً
            form.submit();
        }, 2000);
    }
};

// ===== إدارة الجداول =====
const TableManager = {
    // تحسين الجداول
    enhance: () => {
        const tables = document.querySelectorAll('.table');
        tables.forEach(table => {
            TableManager.setupSorting(table);
            TableManager.setupSearch(table);
            TableManager.setupPagination(table);
        });
    },

    // إعداد الترتيب
    setupSorting: (table) => {
        const headers = table.querySelectorAll('thead th');
        headers.forEach((header, index) => {
            if (header.dataset.sortable !== 'false') {
                header.style.cursor = 'pointer';
                header.innerHTML += ' <i class="bi bi-arrow-down-up ms-1"></i>';
                
                header.addEventListener('click', () => {
                    TableManager.sortTable(table, index);
                });
            }
        });
    },

    // ترتيب الجدول
    sortTable: (table, columnIndex) => {
        const tbody = table.querySelector('tbody');
        const rows = Array.from(tbody.querySelectorAll('tr'));
        
        rows.sort((a, b) => {
            const aText = a.cells[columnIndex].textContent.trim();
            const bText = b.cells[columnIndex].textContent.trim();
            
            // محاولة التحويل إلى رقم
            const aNum = parseFloat(aText);
            const bNum = parseFloat(bText);
            
            if (!isNaN(aNum) && !isNaN(bNum)) {
                return aNum - bNum;
            }
            
            return aText.localeCompare(bText, 'ar');
        });

        // إعادة ترتيب الصفوف
        rows.forEach(row => tbody.appendChild(row));
    },

    // إعداد البحث
    setupSearch: (table) => {
        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.className = 'form-control mb-3';
        searchInput.placeholder = 'البحث في الجدول...';
        
        table.parentNode.insertBefore(searchInput, table);
        
        searchInput.addEventListener('input', (e) => {
            TableManager.filterTable(table, e.target.value);
        });
    },

    // تصفية الجدول
    filterTable: (table, searchTerm) => {
        const rows = table.querySelectorAll('tbody tr');
        const term = searchTerm.toLowerCase();
        
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            if (text.includes(term)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    },

    // إعداد التصفح
    setupPagination: (table) => {
        const rowsPerPage = 10;
        const rows = Array.from(table.querySelectorAll('tbody tr'));
        
        if (rows.length <= rowsPerPage) return;
        
        const totalPages = Math.ceil(rows.length / rowsPerPage);
        let currentPage = 1;
        
        // إنشاء عناصر التصفح
        const pagination = document.createElement('nav');
        pagination.innerHTML = `
            <ul class="pagination justify-content-center mt-3">
                <li class="page-item">
                    <a class="page-link" href="#" id="prevPage">السابق</a>
                </li>
                <li class="page-item">
                    <span class="page-link" id="pageInfo">1 من ${totalPages}</span>
                </li>
                <li class="page-item">
                    <a class="page-link" href="#" id="nextPage">التالي</a>
                </li>
            </ul>
        `;
        
        table.parentNode.appendChild(pagination);
        
        // إعداد الأحداث
        const prevBtn = pagination.querySelector('#prevPage');
        const nextBtn = pagination.querySelector('#nextPage');
        const pageInfo = pagination.querySelector('#pageInfo');
        
        const updateTable = () => {
            const start = (currentPage - 1) * rowsPerPage;
            const end = start + rowsPerPage;
            
            rows.forEach((row, index) => {
                if (index >= start && index < end) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
            
            pageInfo.textContent = `${currentPage} من ${totalPages}`;
            prevBtn.parentNode.classList.toggle('disabled', currentPage === 1);
            nextBtn.parentNode.classList.toggle('disabled', currentPage === totalPages);
        };
        
        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (currentPage > 1) {
                currentPage--;
                updateTable();
            }
        });
        
        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (currentPage < totalPages) {
                currentPage++;
                updateTable();
            }
        });
        
        updateTable();
    }
};

// ===== إدارة الرسوم البيانية =====
const ChartManager = {
    // إنشاء رسم بياني دائري للدرجات
    createGradeChart: (canvasId, data) => {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 10;
        
        let currentAngle = -Math.PI / 2;
        const total = data.reduce((sum, item) => sum + item.value, 0);
        
        data.forEach((item, index) => {
            const sliceAngle = (item.value / total) * 2 * Math.PI;
            
            // رسم القطعة
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = item.color;
            ctx.fill();
            
            currentAngle += sliceAngle;
        });
    },

    // إنشاء رسم بياني خطي للتقدم
    createProgressChart: (canvasId, data) => {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const padding = 40;
        const chartWidth = canvas.width - 2 * padding;
        const chartHeight = canvas.height - 2 * padding;
        
        // رسم المحاور
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 1;
        
        // المحور السيني
        ctx.beginPath();
        ctx.moveTo(padding, canvas.height - padding);
        ctx.lineTo(canvas.width - padding, canvas.height - padding);
        ctx.stroke();
        
        // المحور الصادي
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, canvas.height - padding);
        ctx.stroke();
        
        // رسم البيانات
        if (data.length > 1) {
            ctx.strokeStyle = '#4f46e5';
            ctx.lineWidth = 3;
            ctx.beginPath();
            
            data.forEach((point, index) => {
                const x = padding + (index / (data.length - 1)) * chartWidth;
                const y = canvas.height - padding - (point.value / 100) * chartHeight;
                
                if (index === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            
            ctx.stroke();
            
            // رسم النقاط
            ctx.fillStyle = '#4f46e5';
            data.forEach((point, index) => {
                const x = padding + (index / (data.length - 1)) * chartWidth;
                const y = canvas.height - padding - (point.value / 100) * chartHeight;
                
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, 2 * Math.PI);
                ctx.fill();
            });
        }
    }
};

// ===== إدارة الوضع المظلم =====
const ThemeManager = {
    // تبديل الوضع المظلم
    toggleDarkMode: () => {
        document.body.classList.toggle('dark-mode');
        ParentMonitoringSystem.state.darkMode = !ParentMonitoringSystem.state.darkMode;
        
        // حفظ الإعداد
        localStorage.setItem('darkMode', ParentMonitoringSystem.state.darkMode);
        
        // تحديث الأيقونة
        const icon = document.querySelector('#darkModeToggle i');
        if (icon) {
            icon.className = ParentMonitoringSystem.state.darkMode ? 'bi bi-sun' : 'bi bi-moon';
        }
    },

    // تحميل إعدادات الوضع المظلم
    loadDarkModePreference: () => {
        const savedPreference = localStorage.getItem('darkMode');
        if (savedPreference === 'true') {
            document.body.classList.add('dark-mode');
            ParentMonitoringSystem.state.darkMode = true;
        }
    }
};

// ===== التهيئة الرئيسية =====
const init = () => {
    // انتظار تحميل DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
        return;
    }

    // تحميل إعدادات الوضع المظلم
    ThemeManager.loadDarkModePreference();

    // تحسين النماذج
    FormManager.enhance();

    // تحسين الجداول
    TableManager.enhance();

    // إعداد الحركات
    AnimationManager.animateCards();
    AnimationManager.animateStats();
    AnimationManager.setupButtonAnimations();
    AnimationManager.setupCardAnimations();

    // إعداد الأحداث العامة
    setupGlobalEvents();

    // إخفاء التنبيهات تلقائياً
    setTimeout(() => {
        const alerts = document.querySelectorAll('.alert');
        alerts.forEach(alert => {
            const bsAlert = new bootstrap.Alert(alert);
            if (bsAlert) {
                bsAlert.close();
            }
        });
    }, 5000);

    console.log('نظام مراقبة أولياء الأمور تم تحميله بنجاح');
};

// ===== الأحداث العامة =====
const setupGlobalEvents = () => {
    // تبديل الوضع المظلم
    const darkModeToggle = document.getElementById('darkModeToggle');
    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', ThemeManager.toggleDarkMode);
    }

    // تأكيد الحذف
    const deleteButtons = document.querySelectorAll('[data-confirm-delete]');
    deleteButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            if (!confirm('هل أنت متأكد من الحذف؟')) {
                e.preventDefault();
            }
        });
    });

    // تحديث الوقت الحقيقي
    updateRealTimeElements();
    setInterval(updateRealTimeElements, 60000); // كل دقيقة
};

// ===== تحديث العناصر في الوقت الحقيقي =====
const updateRealTimeElements = () => {
    const timeElements = document.querySelectorAll('[data-real-time]');
    timeElements.forEach(element => {
        const timestamp = element.dataset.timestamp;
        if (timestamp) {
            element.textContent = Utils.formatDate(timestamp);
        }
    });
};

// ===== تصدير الوظائف للاستخدام العام =====
window.ParentMonitoringSystem = ParentMonitoringSystem;
window.NotificationManager = NotificationManager;
window.FormManager = FormManager;
window.TableManager = TableManager;
window.ChartManager = ChartManager;
window.ThemeManager = ThemeManager;

// بدء التطبيق
init();

