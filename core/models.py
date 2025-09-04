from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import MinValueValidator, MaxValueValidator


class User(AbstractUser):
    PARENT = "parent"
    TEACHER = "teacher"
    STUDENT = "student"
    ADMIN = "admin"
    USER_TYPE_CHOICES = (
        (PARENT, "Parent"),
        (TEACHER, "Teacher"),
        (STUDENT, "Student"),
        (ADMIN, "Admin"),
    )
    user_type = models.CharField(max_length=10, choices=USER_TYPE_CHOICES, default="student")

    def __str__(self):
        return f"{self.username} ({self.get_user_type_display()})"


class Subject(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.name


class Classroom(models.Model):
    class_id = models.CharField(max_length=50, unique=True)
    class_name = models.CharField(max_length=100)
    grade_level = models.CharField(max_length=50)
    homeroom_teacher = models.ForeignKey(
        "User", on_delete=models.SET_NULL, null=True, blank=True, related_name="homeroom_classes",
        limit_choices_to={"user_type": "teacher"}
    )

    def __str__(self):
        return f"{self.class_name} ({self.grade_level})"


class TeacherProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="teacher_profile")
    subjects = models.ManyToManyField(Subject, blank=True, related_name="teachers")

    def __str__(self):
        return f"Teacher: {self.user.username}"


class StudentProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="student_profile")
    classroom = models.ForeignKey(Classroom, on_delete=models.SET_NULL, null=True, blank=True, related_name="students")
    parents = models.ManyToManyField(User, blank=True, related_name="children", limit_choices_to={"user_type": "parent"})

    def __str__(self):
        return f"Student: {self.user.username}"


class Grade(models.Model):
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name="grades")
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name="grades")
    teacher = models.ForeignKey(User, on_delete=models.CASCADE, related_name="grades_given", limit_choices_to={"user_type": "teacher"})
    score = models.DecimalField(max_digits=5, decimal_places=2, validators=[MinValueValidator(0), MaxValueValidator(100)])
    date_recorded = models.DateField(auto_now_add=True)
    notes = models.TextField(blank=True, null=True)

    class Meta:
        ordering = ["-date_recorded"]

    def __str__(self):
        return f"{self.student.user.username} - {self.subject.name}: {self.score}"


class Message(models.Model):
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name="sent_messages")
    receiver = models.ForeignKey(User, on_delete=models.CASCADE, related_name="received_messages")
    subject = models.CharField(max_length=200)
    body = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ["-timestamp"]

    def __str__(self):
        return f"From {self.sender.username} to {self.receiver.username}: {self.subject}"


class Notification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="notifications")
    message = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ["-timestamp"]

    def __str__(self):
        return f"Notification for {self.user.username}: {self.message[:50]}..."


