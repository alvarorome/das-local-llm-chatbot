from django.urls import path
from .views import ChatListCreateView, ChatDetailView, ChatMessageCreateView

urlpatterns = [
    path("", ChatListCreateView.as_view()),       
    path("<int:chat_id>/", ChatDetailView.as_view()),
    path("<int:chat_id>/message/", ChatMessageCreateView.as_view()),  ]
