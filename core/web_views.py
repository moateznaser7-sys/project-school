from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required, user_passes_test
from django.contrib import messages
from django.db.models import Avg, Q
from django.core.paginator import Paginator

from .models import User, StudentProfile, Grade, Message, Notification, Subject, Classroom
from .forms import LoginForm, GradeForm, MessageForm, SubjectForm, ClassroomForm, SearchForm, StudentProfileForm


def is_admin(user):
    return user.is_authenticated and user.user_type == User.ADMIN

def is_teacher(user):
    return user.is_authenticated and user.user_type == User.TEACHER

def is_parent(user):
    return user.is_authenticated and user.user_type == User.PARENT

def is_student(user):
    return user.is_authenticated and user.user_type == User.STUDENT


def home(request):
    if request.user.is_authenticated:
        return redirect("dashboard")
    return render(request, "core/home.html")


def login_view(request):
    if request.user.is_authenticated:
        return redirect("dashboard")

    if request.method == "POST":
        form = LoginForm(request.POST)
        if form.is_valid():
            username = form.cleaned_data["username"]
            password = form.cleaned_data["password"]
            user = authenticate(request, username=username, password=password)
            if user is not None:
                login(request, user)
                messages.success(request, f"مرحباً بك، {user.first_name or user.username}!")
                return redirect("dashboard")
            else:
                messages.error(request, "اسم المستخدم أو كلمة المرور غير صحيحة.")
    else:
        form = LoginForm()
    return render(request, "core/login.html", {"form": form})


@login_required
def logout_view(request):
    logout(request)
    messages.info(request, "تم تسجيل الخروج بنجاح.")
    return redirect("home")


@login_required
def dashboard(request):
    unread_messages_count = Message.objects.filter(receiver=request.user, is_read=False).count()
    unread_notifications_count = Notification.objects.filter(user=request.user, is_read=False).count()

    context = {
        "unread_messages_count": unread_messages_count,
        "unread_notifications_count": unread_notifications_count,
    }

    if request.user.user_type == User.ADMIN:
        total_users = User.objects.count()
        total_students = User.objects.filter(user_type=User.STUDENT).count()
        total_teachers = User.objects.filter(user_type=User.TEACHER).count()
        total_parents = User.objects.filter(user_type=User.PARENT).count()
        total_grades = Grade.objects.count()
        total_messages = Message.objects.count()
        recent_grades = Grade.objects.order_by("-date_recorded")[:5]

        context.update({
            "total_users": total_users,
            "total_students": total_students,
            "total_teachers": total_teachers,
            "total_parents": total_parents,
            "total_grades": total_grades,
            "total_messages": total_messages,
            "recent_grades": recent_grades,
        })
        return render(request, "core/admin_dashboard.html", context)

    elif request.user.user_type == User.TEACHER:
        teacher_subjects = Subject.objects.filter(teachers__in=[request.user.id])
        recent_grades = Grade.objects.filter(teacher=request.user).order_by("-date_recorded")[:5]
        context.update({
            "subjects": teacher_subjects,
            "recent_grades": recent_grades,
        })
        return render(request, "core/teacher_dashboard.html", context)

    elif request.user.user_type == User.PARENT:
        children_profiles = StudentProfile.objects.filter(parents=request.user)
        children_data = []
        for child_profile in children_profiles:
            child_grades = Grade.objects.filter(student=child_profile).order_by("-date_recorded")
            average_score = child_grades.aggregate(Avg("score"))["score__avg"]
            children_data.append({
                "student": child_profile,
                "recent_grades": child_grades[:5],
                "average": round(average_score, 2) if average_score else 0,
            })
        context.update({
            "children": children_data,
        })
        return render(request, "core/parent_dashboard.html", context)

    elif request.user.user_type == User.STUDENT:
        student_profile = get_object_or_404(StudentProfile, user=request.user)
        student_grades = Grade.objects.filter(student=student_profile).order_by("-date_recorded")
        average_score = student_grades.aggregate(Avg("score"))["score__avg"]
        context.update({
            "student_profile": student_profile,
            "recent_grades": student_grades[:5],
            "average": round(average_score, 2) if average_score else 0,
        })
        return render(request, "core/student_dashboard.html", context)

    return render(request, "core/dashboard.html", context) # Fallback dashboard


@login_required
def grades_list(request):
    grades = Grade.objects.all().order_by("-date_recorded")

    if request.user.user_type == User.TEACHER:
        grades = grades.filter(teacher=request.user)
    elif request.user.user_type == User.PARENT:
        children_profiles = StudentProfile.objects.filter(parents=request.user)
        grades = grades.filter(student__in=children_profiles)
    elif request.user.user_type == User.STUDENT:
        student_profile = get_object_or_404(StudentProfile, user=request.user)
        grades = grades.filter(student=student_profile)

    search_query = request.GET.get("search")
    if search_query:
        grades = grades.filter(
            Q(student__user__first_name__icontains=search_query) |
            Q(student__user__last_name__icontains=search_query) |
            Q(subject__name__icontains=search_query) |
            Q(teacher__first_name__icontains=search_query) |
            Q(teacher__last_name__icontains=search_query)
        )

    paginator = Paginator(grades, 10)  # Show 10 grades per page
    page_number = request.GET.get("page")
    page_obj = paginator.get_page(page_number)

    context = {
        "page_obj": page_obj,
        "search": search_query,
        "unread_messages_count": Message.objects.filter(receiver=request.user, is_read=False).count(),
        "unread_notifications_count": Notification.objects.filter(user=request.user, is_read=False).count(),
    }
    return render(request, "core/grades_list.html", context)


@login_required
@user_passes_test(lambda u: u.user_type in [User.ADMIN, User.TEACHER])
def add_grade(request):
    if request.method == "POST":
        form = GradeForm(request.POST)
        if form.is_valid():
            grade = form.save(commit=False)
            if request.user.user_type == User.TEACHER:
                grade.teacher = request.user  # Assign current teacher if not admin
            grade.save()
            messages.success(request, "تم إضافة الدرجة بنجاح!")
            return redirect("grades_list")
        else:
            messages.error(request, "حدث خطأ أثناء إضافة الدرجة. يرجى التحقق من البيانات.")
    else:
        form = GradeForm()

    context = {
        "form": form,
        "unread_messages_count": Message.objects.filter(receiver=request.user, is_read=False).count(),
        "unread_notifications_count": Notification.objects.filter(user=request.user, is_read=False).count(),
    }
    return render(request, "core/add_grade.html", context)


@login_required
def student_grades(request, student_id):
    student_profile = get_object_or_404(StudentProfile, id=student_id)

    # Ensure only parents of this student, or admin/teacher can view
    if request.user.user_type == User.PARENT and request.user not in student_profile.parents.all():
        messages.error(request, "ليس لديك صلاحية لعرض درجات هذا الطالب.")
        return redirect("dashboard")
    elif request.user.user_type == User.STUDENT and request.user != student_profile.user:
        messages.error(request, "ليس لديك صلاحية لعرض درجات طالب آخر.")
        return redirect("dashboard")
    elif request.user.user_type == User.TEACHER and not Grade.objects.filter(student=student_profile, teacher=request.user).exists():
        messages.error(request, "ليس لديك صلاحية لعرض درجات هذا الطالب.")
        return redirect("dashboard")

    grades = Grade.objects.filter(student=student_profile).order_by("-date_recorded")
    average_score = grades.aggregate(Avg("score"))["score__avg"]

    context = {
        "student": student_profile,
        "grades": grades,
        "average": round(average_score, 2) if average_score else 0,
        "unread_messages_count": Message.objects.filter(receiver=request.user, is_read=False).count(),
        "unread_notifications_count": Notification.objects.filter(user=request.user, is_read=False).count(),
    }
    return render(request, "core/student_grades.html", context)


@login_required
def messages_list(request):
    received_messages = Message.objects.filter(receiver=request.user).order_by("-timestamp")
    sent_messages = Message.objects.filter(sender=request.user).order_by("-timestamp")

    all_messages = (received_messages | sent_messages).distinct().order_by("-timestamp")

    paginator = Paginator(all_messages, 10)  # Show 10 messages per page
    page_number = request.GET.get("page")
    page_obj = paginator.get_page(page_number)

    context = {
        "page_obj": page_obj,
        "unread_messages_count": Message.objects.filter(receiver=request.user, is_read=False).count(),
        "unread_notifications_count": Notification.objects.filter(user=request.user, is_read=False).count(),
    }
    return render(request, "core/messages_list.html", context)


@login_required
def message_detail(request, message_id):
    message = get_object_or_404(Message, id=message_id)

    if message.receiver != request.user and message.sender != request.user:
        messages.error(request, "ليس لديك صلاحية لعرض هذه الرسالة.")
        return redirect("messages_list")

    if message.receiver == request.user and not message.is_read:
        message.is_read = True
        message.save()

    context = {
        "message": message,
        "unread_messages_count": Message.objects.filter(receiver=request.user, is_read=False).count(),
        "unread_notifications_count": Notification.objects.filter(user=request.user, is_read=False).count(),
    }
    return render(request, "core/message_detail.html", context)


@login_required
def send_message(request):
    if request.method == "POST":
        form = MessageForm(request.POST)
        if form.is_valid():
            message = form.save(commit=False)
            message.sender = request.user
            message.save()
            messages.success(request, "تم إرسال الرسالة بنجاح!")
            return redirect("messages_list")
        else:
            messages.error(request, "حدث خطأ أثناء إرسال الرسالة. يرجى التحقق من البيانات.")
    else:
        form = MessageForm()
        # Filter receivers to exclude the sender and only allow specific user types if needed
        form.fields["receiver"].queryset = User.objects.exclude(id=request.user.id)

    context = {
        "form": form,
        "unread_messages_count": Message.objects.filter(receiver=request.user, is_read=False).count(),
        "unread_notifications_count": Notification.objects.filter(user=request.user, is_read=False).count(),
    }
    return render(request, "core/send_message.html", context)


@login_required
def notifications_list(request):
    notifications = Notification.objects.filter(user=request.user).order_by("-timestamp")

    paginator = Paginator(notifications, 10)  # Show 10 notifications per page
    page_number = request.GET.get("page")
    page_obj = paginator.get_page(page_number)

    context = {
        "page_obj": page_obj,
        "unread_messages_count": Message.objects.filter(receiver=request.user, is_read=False).count(),
        "unread_notifications_count": Notification.objects.filter(user=request.user, is_read=False).count(),
    }
    return render(request, "core/notifications_list.html", context)


@login_required
def mark_notification_read(request, notification_id):
    notification = get_object_or_404(Notification, id=notification_id, user=request.user)
    if not notification.is_read:
        notification.is_read = True
        notification.save()
        messages.success(request, "تم وضع علامة على الإشعار كمقروء.")
    return redirect("notifications_list")


@login_required
@user_passes_test(is_admin)
def subjects_list(request):
    subjects = Subject.objects.all().order_by("name")
    context = {
        "subjects": subjects,
        "unread_messages_count": Message.objects.filter(receiver=request.user, is_read=False).count(),
        "unread_notifications_count": Notification.objects.filter(user=request.user, is_read=False).count(),
    }
    return render(request, "core/subjects_list.html", context)


@login_required
@user_passes_test(is_admin)
def add_subject(request):
    if request.method == "POST":
        form = SubjectForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, "تم إضافة المادة بنجاح!")
            return redirect("subjects_list")
        else:
            messages.error(request, "حدث خطأ أثناء إضافة المادة. يرجى التحقق من البيانات.")
    else:
        form = SubjectForm()

    context = {
        "form": form,
        "unread_messages_count": Message.objects.filter(receiver=request.user, is_read=False).count(),
        "unread_notifications_count": Notification.objects.filter(user=request.user, is_read=False).count(),
    }
    return render(request, "core/add_subject.html", context)


@login_required
@user_passes_test(is_admin)
def classrooms_list(request):
    classrooms = Classroom.objects.all().order_by("class_name")
    context = {
        "classrooms": classrooms,
        "unread_messages_count": Message.objects.filter(receiver=request.user, is_read=False).count(),
        "unread_notifications_count": Notification.objects.filter(user=request.user, is_read=False).count(),
    }
    return render(request, "core/classrooms_list.html", context)


@login_required
@user_passes_test(is_admin)
def add_classroom(request):
    if request.method == "POST":
        form = ClassroomForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, "تم إضافة الفصل بنجاح!")
            return redirect("classrooms_list")
        else:
            messages.error(request, "حدث خطأ أثناء إضافة الفصل. يرجى التحقق من البيانات.")
    else:
        form = ClassroomForm()

    context = {
        "form": form,
        "unread_messages_count": Message.objects.filter(receiver=request.user, is_read=False).count(),
        "unread_notifications_count": Notification.objects.filter(user=request.user, is_read=False).count(),
    }
    return render(request, "core/add_classroom.html", context)


@login_required
def student_grades(request, student_id):
    student_profile = get_object_or_404(StudentProfile, id=student_id)

    # Ensure only parents of this student, or admin/teacher can view
    if request.user.user_type == User.PARENT and request.user not in student_profile.parents.all():
        messages.error(request, "ليس لديك صلاحية لعرض درجات هذا الطالب.")
        return redirect("dashboard")
    elif request.user.user_type == User.STUDENT and request.user != student_profile.user:
        messages.error(request, "ليس لديك صلاحية لعرض درجات طالب آخر.")
        return redirect("dashboard")
    elif request.user.user_type == User.TEACHER and not Grade.objects.filter(student=student_profile, teacher=request.user).exists():
        messages.error(request, "ليس لديك صلاحية لعرض درجات هذا الطالب.")
        return redirect("dashboard")

    grades = Grade.objects.filter(student=student_profile).order_by("-date_recorded")
    average_score = grades.aggregate(Avg("score"))["score__avg"]

    context = {
        "student": student_profile,
        "grades": grades,
        "average": round(average_score, 2) if average_score else 0,
        "unread_messages_count": Message.objects.filter(receiver=request.user, is_read=False).count(),
        "unread_notifications_count": Notification.objects.filter(user=request.user, is_read=False).count(),
    }
    return render(request, "core/student_grades.html", context)


