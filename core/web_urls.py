from django.urls import path
from . import web_views

urlpatterns = [
    # الصفحة الرئيسية والمصادقة
    path('', web_views.home, name='home'),
    path('login/', web_views.login_view, name='login'),
    path('logout/', web_views.logout_view, name='logout'),
    
    # لوحة التحكم
    path('dashboard/', web_views.dashboard, name='dashboard'),
    
    # الدرجات
    path('grades/', web_views.grades_list, name='grades_list'),
    path('grades/add/', web_views.add_grade, name='add_grade'),
    path('students/<int:student_id>/grades/', web_views.student_grades, name='student_grades'),
    
    # الرسائل
    path('messages/', web_views.messages_list, name='messages_list'),
    path('messages/send/', web_views.send_message, name='send_message'),
    path('messages/<int:message_id>/', web_views.message_detail, name='message_detail'),
    
    # الإشعارات
    path('notifications/', web_views.notifications_list, name='notifications_list'),
    path('notifications/<int:notification_id>/mark-read/', web_views.mark_notification_read, name='mark_notification_read'),
    
    # المواد الدراسية
    path('subjects/', web_views.subjects_list, name='subjects_list'),
    path('subjects/add/', web_views.add_subject, name='add_subject'),
    
    # الفصول الدراسية
    path('classrooms/', web_views.classrooms_list, name='classrooms_list'),
    path('classrooms/add/', web_views.add_classroom, name='add_classroom'),
]

