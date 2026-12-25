from .base import *
from .models import *
from .documents import extract
from django.shortcuts import get_object_or_404 as get
from collections import Counter
from django.contrib.auth.models import Permission


def skills(s):
    return {
        k
        for k in "python java javascript react django sql html css pandas excel marketing design figma linux git aws statistics typescript postgresql mongodb mysql docker kubernetes flask fastapi pytorch tensorflow numpy tableau powerbi angular kotlin swift rust cybersecurity selenium".split()
        if re.search(r"\b" + k + r"\b", s.lower())
    }


@dispatch
def workspace(u, r, d, a):
    jobs = Internship.objects.select_related("company")
    apps = Application.objects.select_related("student", "internship")
    p = None
    if r == "student":
        p = Profile.objects.get_or_create(student=u)[0]
        jobs = jobs.filter(approved=True)
        apps = apps.filter(student=u)
    elif r == "company":
        jobs = jobs.filter(company=u)
        apps = apps.filter(internship__company=u)
    elif not u.is_staff:
        raise PermissionDenied()
    if a == "profile" and p:
        p.skills = d["skills"][:500]
        if "file" in d:
            p.resume = extract(d["file"])
        p.save()
    elif a == "post" and r == "company":
        require(0 <= int(d["stipend"]) < 10000000)
        Internship.objects.create(
            company=u,
            title=d["title"][:200],
            description=d["description"][:4000],
            location=d["location"][:100],
            stipend=d["stipend"],
        )
    elif a == "verify" and u.is_staff:
        employer = get(User, pk=d["id"], groups__name="company", is_active=True)
        employer.user_permissions.add(
            Permission.objects.get(
                content_type__app_label="core", codename="add_internship"
            )
        )
    elif a == "approve" and u.is_staff:
        job = get(jobs, pk=d["id"])
        require(job.company.has_perm("core.add_internship"), "Verify employer first")
        job.approved = True
        job.save()
    elif a == "apply" and p:
        require(p.resume, "Upload your resume first")
        Application.objects.create(
            student=u, internship=get(jobs, pk=d["id"]), resume=p.resume
        )
    elif a == "review" and r == "company":
        require(d["status"] in ("accepted", "rejected"))
        entry = get(apps, pk=d["id"])
        entry.status = d["status"]
        entry.save()
    elif a:
        raise PermissionDenied()
    have = skills(p.skills + " " + p.resume) if p else set()
    listings = []
    for j in jobs:
        needed = skills(j.title + " " + j.description)
        listings.append(
            dict(
                id=j.pk,
                title=j.title,
                company=j.company.username,
                employer=j.company_id,
                verified=j.company.has_perm("core.add_internship"),
                location=j.location,
                description=j.description,
                stipend=j.stipend,
                approved=j.approved,
                match=round(100 * len(needed & have) / max(1, len(needed))),
                missing=sorted(needed - have),
            )
        )
    return dict(
        jobs=sorted(listings, key=lambda j: -j["match"]),
        skills=sorted(have),
        saved=bool(p and p.resume),
        summary=Counter(apps.values_list("status", flat=True)),
        applications=[
            dict(
                id=e.pk,
                job=e.internship_id,
                title=e.internship.title,
                name=e.student.username,
                status=e.status,
                resume=e.resume,
            )
            for e in apps
        ],
    )
