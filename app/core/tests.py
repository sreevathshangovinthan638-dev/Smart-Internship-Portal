from .models import *
from rest_framework.test import APITestCase
from django.contrib.auth.models import Group
from django.core.files.uploadedfile import SimpleUploadedFile


class Flow(APITestCase):
    def test_apply(self):
        def as_role(name):
            u = User.objects.create_user(name, is_staff=name == "admin")
            u.groups.add(Group.objects.create(name=name))
            self.client.force_authenticate(u)
            return u

        def post(a, **d):
            return self.client.post("/api/work", dict(action=a, **d))

        company = as_role("company")
        post("post", title="React", description="Java", stipend=500, location="PSG")
        j = Internship.objects.get()
        student = as_role("student")
        self.assertEqual(post("approve", id=j.pk).status_code, 403)
        post(
            "profile", file=SimpleUploadedFile("cv.txt", b"Java React"), skills="React"
        )
        self.assertEqual(post("apply", id=j.pk).status_code, 404)
        self.assertEqual(post("verify", id=company.pk).status_code, 403)
        as_role("admin")
        self.assertEqual(post("approve", id=j.pk).status_code, 400)
        self.assertEqual(post("verify", id=company.pk).status_code, 200)
        post("approve", id=j.pk)
        self.client.force_authenticate(student)
        dashboard = self.client.get("/api/work").data
        self.assertEqual(dashboard["jobs"][0]["match"], 100)
        self.assertIn("react", dashboard["skills"])
        self.assertEqual(post("apply", id=j.pk).status_code, 200)
        self.assertEqual(post("apply", id=j.pk).status_code, 400)
        self.client.force_authenticate(company)
        post("review", id=Application.objects.get().pk, status="accepted")
        self.assertEqual(Application.objects.get().status, "accepted")
        self.assertEqual(self.client.get("/api/work").data["summary"]["accepted"], 1)
