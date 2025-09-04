from django import forms
from django.contrib.auth.forms import UserCreationForm
from .models import User, Grade, Message, Subject, Classroom, StudentProfile


class LoginForm(forms.Form):
    username = forms.CharField(
        max_length=150,
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'اسم المستخدم'
        }),
        label='اسم المستخدم'
    )
    password = forms.CharField(
        widget=forms.PasswordInput(attrs={
            'class': 'form-control',
            'placeholder': 'كلمة المرور'
        }),
        label='كلمة المرور'
    )


class UserRegistrationForm(UserCreationForm):
    email = forms.EmailField(
        required=True,
        widget=forms.EmailInput(attrs={'class': 'form-control'}),
        label='البريد الإلكتروني'
    )
    first_name = forms.CharField(
        max_length=30,
        widget=forms.TextInput(attrs={'class': 'form-control'}),
        label='الاسم الأول'
    )
    last_name = forms.CharField(
        max_length=30,
        widget=forms.TextInput(attrs={'class': 'form-control'}),
        label='اسم العائلة'
    )
    user_type = forms.ChoiceField(
        choices=User.USER_TYPE_CHOICES,
        widget=forms.Select(attrs={'class': 'form-control'}),
        label='نوع المستخدم'
    )

    class Meta:
        model = User
        fields = ('username', 'email', 'first_name', 'last_name', 'user_type', 'password1', 'password2')
        
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['username'].widget.attrs.update({'class': 'form-control'})
        self.fields['password1'].widget.attrs.update({'class': 'form-control'})
        self.fields['password2'].widget.attrs.update({'class': 'form-control'})


class GradeForm(forms.ModelForm):
    class Meta:
        model = Grade
        fields = ['student', 'subject', 'teacher', 'score', 'notes']
        widgets = {
            'student': forms.Select(attrs={'class': 'form-control'}),
            'subject': forms.Select(attrs={'class': 'form-control'}),
            'teacher': forms.Select(attrs={'class': 'form-control'}),
            'score': forms.NumberInput(attrs={
                'class': 'form-control',
                'min': '0',
                'max': '100',
                'step': '0.01'
            }),
            'notes': forms.Textarea(attrs={
                'class': 'form-control',
                'rows': 3,
                'placeholder': 'ملاحظات إضافية (اختياري)'
            })
        }
        labels = {
            'student': 'الطالب',
            'subject': 'المادة',
            'teacher': 'المعلم',
            'score': 'الدرجة',
            'notes': 'ملاحظات'
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # تحديد خيارات الطلاب لتشمل فقط المستخدمين من نوع student
        self.fields['student'].queryset = StudentProfile.objects.all()
        # تحديد خيارات المعلمين لتشمل فقط المستخدمين من نوع teacher
        self.fields['teacher'].queryset = User.objects.filter(user_type='teacher')


class MessageForm(forms.ModelForm):
    class Meta:
        model = Message
        fields = ['receiver', 'subject', 'body']
        widgets = {
            'receiver': forms.Select(attrs={'class': 'form-control'}),
            'subject': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'موضوع الرسالة'
            }),
            'body': forms.Textarea(attrs={
                'class': 'form-control',
                'rows': 5,
                'placeholder': 'نص الرسالة'
            })
        }
        labels = {
            'receiver': 'المستقبل',
            'subject': 'الموضوع',
            'body': 'نص الرسالة'
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # استبعاد المرسل من قائمة المستقبلين
        self.fields['receiver'].queryset = User.objects.all()


class SubjectForm(forms.ModelForm):
    class Meta:
        model = Subject
        fields = ['name', 'description']
        widgets = {
            'name': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'اسم المادة'
            }),
            'description': forms.Textarea(attrs={
                'class': 'form-control',
                'rows': 3,
                'placeholder': 'وصف المادة (اختياري)'
            })
        }
        labels = {
            'name': 'اسم المادة',
            'description': 'الوصف'
        }


class ClassroomForm(forms.ModelForm):
    class Meta:
        model = Classroom
        fields = ['class_id', 'class_name', 'grade_level', 'homeroom_teacher']
        widgets = {
            'class_id': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'رمز الفصل'
            }),
            'class_name': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'اسم الفصل'
            }),
            'grade_level': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'المستوى الدراسي'
            }),
            'homeroom_teacher': forms.Select(attrs={'class': 'form-control'})
        }
        labels = {
            'class_id': 'رمز الفصل',
            'class_name': 'اسم الفصل',
            'grade_level': 'المستوى الدراسي',
            'homeroom_teacher': 'معلم الفصل'
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # تحديد خيارات المعلمين لتشمل فقط المستخدمين من نوع teacher
        self.fields['homeroom_teacher'].queryset = User.objects.filter(user_type='teacher')
        self.fields['homeroom_teacher'].empty_label = "اختر معلم الفصل"


class SearchForm(forms.Form):
    search = forms.CharField(
        max_length=100,
        required=False,
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'البحث...'
        }),
        label='البحث'
    )


class StudentProfileForm(forms.ModelForm):
    class Meta:
        model = StudentProfile
        fields = ['classroom', 'parents']
        widgets = {
            'classroom': forms.Select(attrs={'class': 'form-control'}),
            'parents': forms.SelectMultiple(attrs={'class': 'form-control'})
        }
        labels = {
            'classroom': 'الفصل الدراسي',
            'parents': 'أولياء الأمور'
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # تحديد خيارات أولياء الأمور لتشمل فقط المستخدمين من نوع parent
        self.fields['parents'].queryset = User.objects.filter(user_type='parent')
        self.fields['classroom'].empty_label = "اختر الفصل الدراسي"

