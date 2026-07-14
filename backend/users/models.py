from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone


class College(models.Model):
    name = models.CharField(max_length=100, unique=True) # College of Engineering, College of Arts and Sciences, etc.

    def __str__(self):
        return self.name


class Program(models.Model):
    name = models.CharField(max_length=64, unique=True)  # BSIT, BSIE, BSEE, etc.
    college = models.ForeignKey(College, on_delete=models.CASCADE, related_name='programs')

    def __str__(self):
        return f"{self.college} - {self.name}" 


class User(AbstractUser):
    ROLE_CHOICES = (
        ('voter', 'Voter'),
        ('admin', 'Admin'),
        ('superadmin', 'Super Admin'),
    )

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='voter')

    username = models.CharField(max_length=50, unique=True)

    first_name = models.CharField(max_length=50)
    middle_name = models.CharField(max_length=50, blank=True, null=True)
    last_name = models.CharField(max_length=50)
    #image_url = models.URLField(blank=True, null=True)

    program = models.ForeignKey(
        Program,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return self.username

    @property
    def college(self):
        if self.program:
            return self.program.college
        return None