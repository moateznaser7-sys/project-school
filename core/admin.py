from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Subject, Grade, Message, Notification, Classroom, TeacherProfile, StudentProfile

class CustomUserAdmin(UserAdmin):
    model = User
    fieldsets = UserAdmin.fieldsets + (("User Type", {"fields": ("user_type",)}),)
    add_fieldsets = UserAdmin.add_fieldsets + (("User Type", {"fields": ("user_type",)}),)

admin.site.register(User, CustomUserAdmin)
admin.site.register(Subject)
admin.site.register(Grade)
admin.site.register(Message)
admin.site.register(Notification)
admin.site.register(Classroom)
admin.site.register(TeacherProfile)
admin.site.register(StudentProfile)


