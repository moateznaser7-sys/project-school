# نظام مراقبة أولياء الأمور للدرجات الطلابية

## وصف المشروع

نظام إلكتروني شامل لمراقبة الدرجات الطلابية يهدف إلى تحسين التواصل بين المدرسة وأولياء الأمور، ويوفر منصة سهلة الاستخدام لمتابعة الأداء الأكاديمي للطلاب.

## الميزات الرئيسية

### للمعلمين:
- إدخال وتعديل درجات الطلاب
- إرسال رسائل لأولياء الأمور
- عرض تقارير الأداء
- إدارة المواد الدراسية

### لأولياء الأمور:
- عرض درجات أطفالهم في الوقت الفعلي
- تلقي إشعارات فورية عند إدخال درجات جديدة
- التواصل مع المعلمين
- عرض تقارير تحليلية للأداء

### للطلاب:
- عرض درجاتهم الشخصية
- متابعة تقدمهم الأكاديمي
- تلقي الإشعارات

### للإدارة:
- إدارة المستخدمين والصلاحيات
- عرض إحصائيات شاملة
- إدارة الفصول والمواد

## التقنيات المستخدمة

- **Backend**: Django 5.2.5 + Django REST Framework
- **Authentication**: JWT (JSON Web Tokens)
- **Database**: SQLite (قابل للتغيير إلى PostgreSQL/MySQL)
- **API Documentation**: Django REST Framework Browsable API

## متطلبات التشغيل

- Python 3.8+
- Django 5.2.5
- Django REST Framework 3.16.1

## التثبيت والتشغيل

### 1. تثبيت المتطلبات
```bash
pip install -r requirements.txt
```

### 2. تطبيق الهجرات
```bash
python manage.py makemigrations
python manage.py migrate
```

### 3. إنشاء مستخدم إداري
```bash
python manage.py createsuperuser
```

### 4. تشغيل الخادم
```bash
python manage.py runserver
```

الآن يمكن الوصول للنظام عبر: `http://127.0.0.1:8000/`

## API Endpoints

### المصادقة
- `POST /api/auth/register/` - تسجيل مستخدم جديد
- `POST /api/auth/login/` - تسجيل الدخول
- `POST /api/auth/refresh/` - تجديد الرمز المميز
- `GET /api/auth/profile/` - عرض الملف الشخصي

### لوحة التحكم
- `GET /api/dashboard/` - بيانات لوحة التحكم حسب نوع المستخدم

### المواد الدراسية
- `GET /api/subjects/` - عرض جميع المواد
- `POST /api/subjects/` - إضافة مادة جديدة
- `GET /api/subjects/{id}/` - عرض مادة محددة
- `PUT /api/subjects/{id}/` - تحديث مادة
- `DELETE /api/subjects/{id}/` - حذف مادة

### الفصول الدراسية
- `GET /api/classrooms/` - عرض جميع الفصول
- `POST /api/classrooms/` - إضافة فصل جديد
- `GET /api/classrooms/{id}/` - عرض فصل محدد
- `PUT /api/classrooms/{id}/` - تحديث فصل
- `DELETE /api/classrooms/{id}/` - حذف فصل

### الدرجات
- `GET /api/grades/` - عرض الدرجات (حسب صلاحيات المستخدم)
- `POST /api/grades/` - إضافة درجة جديدة
- `GET /api/grades/{id}/` - عرض درجة محددة
- `PUT /api/grades/{id}/` - تحديث درجة
- `DELETE /api/grades/{id}/` - حذف درجة
- `GET /api/students/{student_id}/grades/` - عرض درجات طالب محدد

### الرسائل
- `GET /api/messages/` - عرض الرسائل
- `POST /api/messages/` - إرسال رسالة جديدة
- `GET /api/messages/{id}/` - عرض رسالة محددة
- `PUT /api/messages/{id}/` - تحديث رسالة
- `DELETE /api/messages/{id}/` - حذف رسالة

### الإشعارات
- `GET /api/notifications/` - عرض الإشعارات
- `POST /api/notifications/{id}/mark-read/` - تمييز إشعار كمقروء

## هيكل قاعدة البيانات

### الجداول الرئيسية:
- **User**: المستخدمون (أولياء أمور، معلمون، طلاب، إدارة)
- **StudentProfile**: ملفات الطلاب الشخصية
- **TeacherProfile**: ملفات المعلمين الشخصية
- **Subject**: المواد الدراسية
- **Classroom**: الفصول الدراسية
- **Grade**: الدرجات
- **Message**: الرسائل
- **Notification**: الإشعارات

## الأمان والصلاحيات

- نظام مصادقة قائم على JWT
- صلاحيات محددة لكل نوع مستخدم
- حماية البيانات الحساسة
- تشفير كلمات المرور

## الاختبار

يمكن اختبار النظام باستخدام:
- Django Admin Panel: `http://127.0.0.1:8000/admin/`
- API Browser: `http://127.0.0.1:8000/api/`
- أدوات اختبار API مثل Postman أو curl

### بيانات اختبارية:
- **المدير**: username: `admin`, password: `admin123`

## المساهمة

لتطوير النظام أو إضافة ميزات جديدة:

1. Fork المشروع
2. إنشاء branch جديد للميزة
3. Commit التغييرات
4. Push إلى Branch
5. إنشاء Pull Request

## الدعم

لأي استفسارات أو مشاكل تقنية، يرجى إنشاء Issue في المستودع أو التواصل مع فريق التطوير.

## الترخيص

هذا المشروع مرخص تحت رخصة MIT - راجع ملف LICENSE للتفاصيل.

"# project-school" 
