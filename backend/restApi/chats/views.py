from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import APIException
from django.utils import timezone
from datetime import timedelta
from rest_framework.permissions import IsAuthenticated
from .serializers import UsageSerializer
from ai.llm_service import call_llm




from .models import Chat, ChatMessage
from .serializers import ChatSerializer, ChatMessageSerializer


from drf_spectacular.utils import extend_schema


class LLMUnavailable(APIException):
    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    default_detail = "El modelo no esta disponible en este momento."
    default_code = "llm_unavailable"


class ChatListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        request=ChatSerializer,
        responses=ChatSerializer,
    )
    def post(self, request):
        serializer = ChatSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

    @extend_schema(
        responses=ChatSerializer(many=True),
    )
    def get(self, request):
        chats = Chat.objects.filter(user=request.user).order_by("-created_at")
        serializer = ChatSerializer(chats, many=True)
        return Response(serializer.data)


class ChatDetailView(APIView):
    def get(self, request, chat_id):
        try:
            chat = Chat.objects.get(id=chat_id, user=request.user)
        except Chat.DoesNotExist:
            return Response({"detail": "Chat not found"}, status=404)

        messages = chat.messages.all().order_by("created_at")
        serializer = ChatMessageSerializer(messages, many=True)
        return Response(serializer.data)

    def delete(self, request, chat_id):
        try:
            chat = Chat.objects.get(id=chat_id, user=request.user)
        except Chat.DoesNotExist:
            return Response({"detail": "Chat not found"}, status=404)

        chat.delete()
        return Response(status=204)


class ChatMessageCreateView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        request=ChatMessageSerializer,
        responses=ChatMessageSerializer,
    )
    def post(self, request, chat_id):
        try:
            chat = Chat.objects.get(id=chat_id, user=request.user)
        except Chat.DoesNotExist:
            return Response({"detail": "Chat not found"}, status=404)

        if not request.data.get("content"):
            return Response({"detail": "Content is required"}, status=400)

        usage = request.user.usage
        now = timezone.now()

        if usage.messages_used >= usage.messages_limit:
            if now > usage.reset_date:
                usage.messages_used = 0
                usage.reset_date = now + timedelta(days=30)
                usage.save()
            else:
                return Response(
                    {"detail": "Message limit exceeded"},
                    status=403
                )

        user_message = ChatMessage.objects.create(
            chat=chat,
            role="user",
            content=request.data.get("content")
        )

        messages_queryset = chat.messages.all().order_by("created_at")

        messages = [
            {"role": m.role, "content": m.content}
            for m in messages_queryset
        ]

        try:
            llm_response = call_llm(messages)
        except Exception as exc:
            user_message.delete()
            raise LLMUnavailable(
                "No se pudo contactar con Ollama. Revisa que el servicio este levantado."
            ) from exc

        system_message = ChatMessage.objects.create(
            chat=chat,
            role="system",
            content=llm_response
        )

        usage.messages_used += 1
        usage.save()

        return Response({
            "user_message": ChatMessageSerializer(user_message).data,
            "system_message": ChatMessageSerializer(system_message).data,
        }, status=201)

class UsageView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        usage = request.user.usage
        serializer = UsageSerializer(usage)
        return Response(serializer.data)
