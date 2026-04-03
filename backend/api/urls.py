from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView,
    LoginView,
    CurrentUserView,
    PropertyListView,
    FavouriteListView,
    FavouriteCreateView,
    FavouriteDeleteView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('me/', CurrentUserView.as_view(), name='current_user'),
    path('properties/', PropertyListView.as_view(), name='property_list'),
    path('favourites/', FavouriteListView.as_view(), name='favourite_list'),
    path('favourites/<int:property_id>/', FavouriteCreateView.as_view(), name='favourite_create'),
    path('favourites/<int:property_id>/remove/', FavouriteDeleteView.as_view(), name='favourite_delete'),
]
