from django.conf import settings
from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Record
from .serializers import RecordSerializer


class RecordViewSet(viewsets.ModelViewSet):
    """CRUD API for Record. Router exposes /api/records/."""

    queryset = Record.objects.all()
    serializer_class = RecordSerializer


@api_view(["GET"])
def version_view(request):
    """Return the current build version (used by the Phase 5 experiment)."""
    return Response({"version": settings.APP_BUILD_VERSION})
