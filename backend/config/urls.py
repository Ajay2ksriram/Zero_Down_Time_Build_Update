from django.contrib import admin
from django.urls import include, path

from records.views import version_view

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("records.urls")),
    path("version/", version_view),
]
