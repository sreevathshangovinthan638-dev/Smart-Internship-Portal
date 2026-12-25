from core.models import User,Internship
from django.contrib.auth.models import Group
u,created=User.objects.get_or_create(username="ExampleStudio",defaults={"is_active":False})
if created:
 u.set_unusable_password()
 u.save()
 u.groups.add(Group.objects.get_or_create(name="company")[0])
if not u.is_active:
 for title,description,city,pay in [("Frontend intern","React, JavaScript, CSS and Git","Coimbatore",8000),("Data analyst","Python, SQL, Excel and statistics","Remote",12000),("Design intern","Figma and design","Chennai",7000)]:
  Internship.objects.get_or_create(company=u,title=title,defaults=dict(description=description,location=city,stipend=pay,approved=True))

