from django.core.mail import send_mail
from django.conf import settings
from .models import Notification


def send_notification_email(user, subject, message):
    """Send email notification to user"""
    try:
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [user.email],
            fail_silently=False,
        )
    except Exception as e:
        print(f"Failed to send email to {user.email}: {e}")


def create_notification(user, message):
    """Create a notification for a user"""
    notification = Notification.objects.create(
        user=user,
        message=message
    )
    return notification


def notify_parents_about_grade(grade):
    """Notify parents when their child receives a new grade"""
    student = grade.student
    message = f"New grade recorded for {student.user.first_name} in {grade.subject.name}: {grade.score}/100"
    
    for parent in student.parents.all():
        # Create in-app notification
        create_notification(parent, message)
        
        # Send email notification (optional)
        if parent.email:
            send_notification_email(
                parent,
                "New Grade Notification",
                message
            )


def calculate_student_average(student_profile, subject=None):
    """Calculate average grade for a student, optionally for a specific subject"""
    from .models import Grade
    
    grades = Grade.objects.filter(student=student_profile)
    if subject:
        grades = grades.filter(subject=subject)
    
    if grades.exists():
        total = sum(float(grade.score) for grade in grades)
        return round(total / grades.count(), 2)
    return 0


def get_student_performance_summary(student_profile):
    """Get performance summary for a student"""
    from .models import Grade, Subject
    
    summary = {
        'overall_average': calculate_student_average(student_profile),
        'subject_averages': {},
        'total_grades': Grade.objects.filter(student=student_profile).count(),
        'recent_grades': Grade.objects.filter(student=student_profile).order_by('-date_recorded')[:5]
    }
    
    # Calculate average for each subject
    subjects = Subject.objects.filter(grades__student=student_profile).distinct()
    for subject in subjects:
        summary['subject_averages'][subject.name] = calculate_student_average(student_profile, subject)
    
    return summary

