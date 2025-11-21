"""
URL configuration for SkillSwap project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import (  # pyright: ignore[reportMissingImports]
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView
)
from apps.users.views import index_view

urlpatterns = [
    # Root - redirect to frontend
    path('', index_view, name='index'),
    
    # Admin
    path('admin/', admin.site.urls),
    
    # API Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
    
    # API endpoints
    path('api/auth/', include('apps.users.urls')),
    path('api/skills/', include('apps.skills.urls')),
    path('api/swaps/', include('apps.swaps.urls')),
    path('api/gamification/', include('apps.gamification.urls')),
    # path('api/chat/', include('apps.chat.urls')),  # Disabled for simplified setup
    # path('api/ai/', include('apps.ai_engine.urls')),  # Disabled for simplified setup (needs numpy/scikit-learn)
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

# Customize admin site
admin.site.site_header = "SkillSwap Administration"
admin.site.site_title = "SkillSwap Admin Portal"
admin.site.index_title = "Welcome to SkillSwap Admin"


