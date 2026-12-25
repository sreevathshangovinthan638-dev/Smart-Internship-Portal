from django.db import models

# Create your models here.

from django.db import models
from django.contrib.auth.models import User


class Internship(models.Model):

    company = models.ForeignKey(User, on_delete=models.CASCADE)

    title = models.CharField(max_length=200)

    description = models.TextField()

    location = models.CharField(max_length=100)

    approved = models.BooleanField(default=False)
    stipend = models.IntegerField()

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


from django.db import models
from django.contrib.auth.models import User


class Application(models.Model):

    STATUS_CHOICES = (
        ("pending", "Pending"),
        ("accepted", "Accepted"),
        ("rejected", "Rejected"),
    )

    student = models.ForeignKey(User, on_delete=models.CASCADE)

    internship = models.ForeignKey(Internship, on_delete=models.CASCADE)

    resume = models.TextField()

    class Meta:
        unique_together = ("student", "internship")

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")

    applied_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.student.username


class Profile(models.Model):
    student = models.OneToOneField(User, on_delete=models.CASCADE)
    skills = models.TextField(blank=True)
    resume = models.TextField(blank=True)
