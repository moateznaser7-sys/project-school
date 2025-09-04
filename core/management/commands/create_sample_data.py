from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from core.models import Subject, Classroom, TeacherProfile, StudentProfile, Grade
import random
from decimal import Decimal

User = get_user_model()


class Command(BaseCommand):
    help = 'Create sample data for testing'

    def handle(self, *args, **options):
        self.stdout.write('Creating sample data...')

        # Create subjects
        subjects_data = [
            {'name': 'الرياضيات', 'description': 'مادة الرياضيات للمرحلة الأساسية'},
            {'name': 'العلوم', 'description': 'مادة العلوم الطبيعية'},
            {'name': 'اللغة العربية', 'description': 'مادة اللغة العربية والأدب'},
            {'name': 'اللغة الإنجليزية', 'description': 'مادة اللغة الإنجليزية'},
            {'name': 'التاريخ', 'description': 'مادة التاريخ والحضارة'},
            {'name': 'الجغرافيا', 'description': 'مادة الجغرافيا'},
        ]

        subjects = []
        for subject_data in subjects_data:
            subject, created = Subject.objects.get_or_create(
                name=subject_data['name'],
                defaults={'description': subject_data['description']}
            )
            subjects.append(subject)
            if created:
                self.stdout.write(f'Created subject: {subject.name}')

        # Create teachers
        teachers_data = [
            {'username': 'teacher_math', 'first_name': 'أحمد', 'last_name': 'محمد', 'email': 'ahmed@school.com'},
            {'username': 'teacher_science', 'first_name': 'فاطمة', 'last_name': 'علي', 'email': 'fatima@school.com'},
            {'username': 'teacher_arabic', 'first_name': 'محمد', 'last_name': 'حسن', 'email': 'mohammed@school.com'},
            {'username': 'teacher_english', 'first_name': 'سارة', 'last_name': 'أحمد', 'email': 'sara@school.com'},
        ]

        teachers = []
        for teacher_data in teachers_data:
            teacher, created = User.objects.get_or_create(
                username=teacher_data['username'],
                defaults={
                    'first_name': teacher_data['first_name'],
                    'last_name': teacher_data['last_name'],
                    'email': teacher_data['email'],
                    'user_type': 'teacher'
                }
            )
            if created:
                teacher.set_password('teacher123')
                teacher.save()
                self.stdout.write(f'Created teacher: {teacher.username}')
            teachers.append(teacher)

        # Assign subjects to teachers
        if len(teachers) >= 4 and len(subjects) >= 6:
            teachers[0].teacher_profile.subjects.add(subjects[0])  # Math
            teachers[1].teacher_profile.subjects.add(subjects[1])  # Science
            teachers[2].teacher_profile.subjects.add(subjects[2])  # Arabic
            teachers[3].teacher_profile.subjects.add(subjects[3])  # English

        # Create classrooms
        classrooms_data = [
            {'class_id': 'CLASS_1A', 'class_name': 'الصف الأول أ', 'grade_level': 'الأول الابتدائي'},
            {'class_id': 'CLASS_2A', 'class_name': 'الصف الثاني أ', 'grade_level': 'الثاني الابتدائي'},
            {'class_id': 'CLASS_3A', 'class_name': 'الصف الثالث أ', 'grade_level': 'الثالث الابتدائي'},
        ]

        classrooms = []
        for i, classroom_data in enumerate(classrooms_data):
            classroom, created = Classroom.objects.get_or_create(
                class_id=classroom_data['class_id'],
                defaults={
                    'class_name': classroom_data['class_name'],
                    'grade_level': classroom_data['grade_level'],
                    'homeroom_teacher': teachers[i % len(teachers)] if teachers else None
                }
            )
            classrooms.append(classroom)
            if created:
                self.stdout.write(f'Created classroom: {classroom.class_name}')

        # Create parents
        parents_data = [
            {'username': 'parent1', 'first_name': 'خالد', 'last_name': 'العلي', 'email': 'khalid@parent.com'},
            {'username': 'parent2', 'first_name': 'منى', 'last_name': 'السالم', 'email': 'mona@parent.com'},
            {'username': 'parent3', 'first_name': 'عبدالله', 'last_name': 'الأحمد', 'email': 'abdullah@parent.com'},
        ]

        parents = []
        for parent_data in parents_data:
            parent, created = User.objects.get_or_create(
                username=parent_data['username'],
                defaults={
                    'first_name': parent_data['first_name'],
                    'last_name': parent_data['last_name'],
                    'email': parent_data['email'],
                    'user_type': 'parent'
                }
            )
            if created:
                parent.set_password('parent123')
                parent.save()
                self.stdout.write(f'Created parent: {parent.username}')
            parents.append(parent)

        # Create students
        students_data = [
            {'username': 'student1', 'first_name': 'علي', 'last_name': 'العلي', 'email': 'ali@student.com'},
            {'username': 'student2', 'first_name': 'نور', 'last_name': 'السالم', 'email': 'noor@student.com'},
            {'username': 'student3', 'first_name': 'محمد', 'last_name': 'الأحمد', 'email': 'mohammed.s@student.com'},
            {'username': 'student4', 'first_name': 'فاطمة', 'last_name': 'حسن', 'email': 'fatima.s@student.com'},
        ]

        students = []
        for i, student_data in enumerate(students_data):
            student, created = User.objects.get_or_create(
                username=student_data['username'],
                defaults={
                    'first_name': student_data['first_name'],
                    'last_name': student_data['last_name'],
                    'email': student_data['email'],
                    'user_type': 'student'
                }
            )
            if created:
                student.set_password('student123')
                student.save()
                self.stdout.write(f'Created student: {student.username}')

            # Assign student to classroom
            if student.student_profile:
                student.student_profile.classroom = classrooms[i % len(classrooms)]
                student.student_profile.save()

                # Assign parent to student
                if i < len(parents):
                    student.student_profile.parents.add(parents[i])

            students.append(student)

        # Create sample grades
        if students and subjects and teachers:
            for student in students:
                if hasattr(student, 'student_profile'):
                    for subject in subjects[:3]:  # First 3 subjects
                        for _ in range(random.randint(2, 5)):  # 2-5 grades per subject
                            Grade.objects.create(
                                student=student.student_profile,
                                subject=subject,
                                teacher=random.choice(teachers),
                                score=Decimal(str(random.randint(60, 100))),
                                notes=f'درجة تجريبية في مادة {subject.name}'
                            )

        self.stdout.write(self.style.SUCCESS('Sample data created successfully!'))
        self.stdout.write('Login credentials:')
        self.stdout.write('Admin: admin / admin123')
        self.stdout.write('Teachers: teacher_math, teacher_science, teacher_arabic, teacher_english / teacher123')
        self.stdout.write('Parents: parent1, parent2, parent3 / parent123')
        self.stdout.write('Students: student1, student2, student3, student4 / student123')

