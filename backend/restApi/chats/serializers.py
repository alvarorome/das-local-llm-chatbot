from rest_framework import serializers
from .models import Chat, ChatMessage, Usage

class ChatSerializer(serializers.ModelSerializer):
    class Meta:
        model = Chat
        fields = ["id", "title", "created_at"]


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ["id", "role", "content", "created_at"]

class UsageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usage
        fields = ["messages_used", "messages_limit", "reset_date"]
