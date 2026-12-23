import re
from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()


def validate_password_rules(value):
    if len(value) <= 8:
        raise serializers.ValidationError(
            "Password must be longer than 8 characters."
        )

    if not re.search(r"[A-Z]", value):
        raise serializers.ValidationError(
            "Password must contain at least one uppercase letter."
        )

    if not re.search(r"[a-z]", value):
        raise serializers.ValidationError(
            "Password must contain at least one lowercase letter."
        )

    return value


def validate_email_rules(value):
    email_regex = r"^[\w\.-]+@[\w\.-]+\.(com|es)$"
    if not re.match(email_regex, value):
        raise serializers.ValidationError(
            "Email must be valid and end in .com or .es"
        )
    return value


class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ("id", "username", "email", "is_staff", "password", "password2")
        read_only_fields = ("id", "is_staff")

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists.")
        return value
    
    def validate_email(self, value):
        return validate_email_rules(value)

    def validate(self, data):
        password = data.get("password")
        password2 = data.get("password2")

        # Comprobar que coinciden
        if password != password2:
            raise serializers.ValidationError(
                {"password": "Passwords do not match."}
            )

        # Más de 8 caracteres
        try:
            validate_password_rules(password)
        except serializers.ValidationError as exc:
            raise serializers.ValidationError({"password": exc.detail[0]}) from exc

        return data

    def create(self, validated_data):
        validated_data.pop("password2")

        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
        )
        return user

    def update(self, instance, validated_data):
        validated_data.pop("password", None)
        validated_data.pop("password2", None)
        return super().update(instance, validated_data)


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True)

    def validate_new_password(self, value):
        return validate_password_rules(value)


class AdminUserListSerializer(serializers.ModelSerializer):
    messages_used = serializers.IntegerField(source="usage.messages_used", read_only=True)
    messages_limit = serializers.IntegerField(source="usage.messages_limit", read_only=True)
    reset_date = serializers.DateTimeField(source="usage.reset_date", read_only=True)

    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "email",
            "is_staff",
            "messages_used",
            "messages_limit",
            "reset_date",
        )


class AdminUserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("email",)

    def validate_email(self, value):
        value = validate_email_rules(value)

        queryset = User.objects.filter(email=value).exclude(pk=self.instance.pk)
        if queryset.exists():
            raise serializers.ValidationError("Email already exists.")

        return value


class AdminUserPasswordSerializer(serializers.Serializer):
    new_password = serializers.CharField(required=True)

    def validate_new_password(self, value):
        return validate_password_rules(value)
