from django.urls import path
from .views import (
    UserRegisterView,
    UserProfileView,
    LogoutView,
    ChangePasswordView,
    AdminUserDetailView,
    AdminUserPasswordView,
    AdminUserUsageResetView,
)

urlpatterns = [
    path("register/", UserRegisterView.as_view(), name="register"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("profile", UserProfileView.as_view(), name="profile"),
    path("profile/password", ChangePasswordView.as_view(), name="change-password"),
    path("admin/<int:user_id>/", AdminUserDetailView.as_view(), name="admin-user-detail"),
    path(
        "admin/<int:user_id>/password/",
        AdminUserPasswordView.as_view(),
        name="admin-user-password",
    ),
    path(
        "admin/<int:user_id>/reset-usage/",
        AdminUserUsageResetView.as_view(),
        name="admin-user-reset-usage",
    ),
]
