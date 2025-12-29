from django.urls import path, include
from rest_framework import routers
from rest_framework_nested import routers as nested_routers
from .core.views import TemplateViewSet, TemplateSizeViewSet
from .catalog.views import PrintProfileViewSet, SectionRuleViewSet, MeasurementSchemaViewSet
from .placement.views import UserTemplateViewSet, UserPieceViewSet, UserSectionViewSet, UserDesignInputViewSet
from .setdesign.views import SetDesignViewSet

router = routers.SimpleRouter()
router.register(r"templates", TemplateViewSet, basename="templates")

# Nested router for template sizes
templates_router = nested_routers.NestedSimpleRouter(router, r"templates", lookup="template")
templates_router.register(r"sizes", TemplateSizeViewSet, basename="template-sizes")
router.register(r"print-profiles", PrintProfileViewSet, basename="print-profiles")
router.register(r"section-rules", SectionRuleViewSet, basename="section-rules")
router.register(r"measurement-schemas", MeasurementSchemaViewSet, basename="measurement-schemas")
router.register(r"user-templates", UserTemplateViewSet, basename="user-templates")
router.register(r"set-designs", SetDesignViewSet, basename="set-design")

# Simple URL patterns without nested routers for now
# templates_router = routers.NestedSimpleRouter(router, r"templates", lookup="template")
# templates_router.register(r"pieces", PieceSpecViewSet, basename="template-pieces")

# pieces_router = routers.NestedSimpleRouter(templates_router, r"pieces", lookup="piece")
# pieces_router.register(r"sections", SectionSpecViewSet, basename="piece-sections")

# sections_router = routers.NestedSimpleRouter(pieces_router, r"sections", lookup="section")
# sections_router.register(r"slots", PatternSlotViewSet, basename="section-slots")

# ut_router = routers.NestedSimpleRouter(router, r"user-templates", lookup="user_template")
# ut_router.register(r"pieces", UserPieceViewSet, basename="user-template-pieces")

# up_router = routers.NestedSimpleRouter(ut_router, r"pieces", lookup="piece")
# up_router.register(r"sections", UserSectionViewSet, basename="user-piece-sections")

# us_router = routers.NestedSimpleRouter(up_router, r"sections", lookup="section")
# us_router.register(r"design-inputs", UserDesignInputViewSet, basename="user-section-design-inputs")

urlpatterns = [
    # URLs برای اندازه‌گیری‌ها
    path('sizes/', include('apps.template_app.sizes.urls')),
]

urlpatterns += router.urls
urlpatterns += templates_router.urls
# urlpatterns += templates_router.urls + pieces_router.urls + sections_router.urls
# urlpatterns += ut_router.urls + up_router.urls + us_router.urls
