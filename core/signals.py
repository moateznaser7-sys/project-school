from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import User, TeacherProfile, StudentProfile, Grade, Notification


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    """Create appropriate profile when a user is created"""
    if created:
        if instance.user_type == 'teacher':
            TeacherProfile.objects.create(user=instance)
        elif instance.user_type == 'student':
            StudentProfile.objects.create(user=instance)


@receiver(post_save, sender=Grade)
def create_grade_notification(sender, instance, created, **kwargs):
    """Create notification when a new grade is added"""
    if created:
        # Notify the student
        Notification.objects.create(
            user=instance.student.user,
            message=f"New grade recorded for {instance.subject.name}: {instance.score}"
        )
        
        # Notify the parents
        for parent in instance.student.parents.all():
            Notification.objects.create(
                user=parent,
                message=f"New grade recorded for {instance.student.user.first_name} in {instance.subject.name}: {instance.score}"
            )

