from rest_framework import serializers
from .models import College, Program, User
from django.db import transaction

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role']


class MeSerializer(serializers.ModelSerializer):
    program_id = serializers.PrimaryKeyRelatedField(
        source='program',
        queryset=Program.objects.all(),
        allow_null=True,
        required=False,
    )
    program_name = serializers.SerializerMethodField()
    college_id = serializers.SerializerMethodField()
    college_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'role',
            'first_name',
            'middle_name',
            'last_name',
            'program_id',
            'program_name',
            'college_id',
            'college_name',
        ]
        read_only_fields = [
            'id',
            'username',
            'email',
            'role',
            'first_name',
            'middle_name',
            'last_name',
            'program_name',
            'college_id',
            'college_name',
        ]

    def get_program_name(self, obj):
        if obj.program:
            return obj.program.name
        return None

    def get_college_id(self, obj):
        if obj.college:
            return obj.college.id
        return None

    def get_college_name(self, obj):
        if obj.college:
            return obj.college.name
        return None


class MeProfileUpdateSerializer(serializers.ModelSerializer):
    """Self-service profile update for admin and superadmin accounts."""

    current_password = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
    )
    new_password = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
    )

    class Meta:
        model = User
        fields = [
            'email',
            'first_name',
            'middle_name',
            'last_name',
            'current_password',
            'new_password',
        ]

    def validate_email(self, value):
        value = (value or '').strip()
        if not value:
            raise serializers.ValidationError('Email is required.')
        user = self.instance
        if (
            user
            and User.objects.filter(email__iexact=value)
            .exclude(pk=user.pk)
            .exists()
        ):
            raise serializers.ValidationError('This email is already in use.')
        return value

    def validate(self, attrs):
        new_password = (attrs.get('new_password') or '').strip()
        current_password = attrs.get('current_password') or ''

        if new_password:
            if not current_password:
                raise serializers.ValidationError({
                    'current_password': 'Current password is required to set a new password.',
                })
            if len(new_password) < 8:
                raise serializers.ValidationError({
                    'new_password': 'Password must be at least 8 characters.',
                })
        else:
            attrs.pop('current_password', None)
            attrs.pop('new_password', None)

        return attrs

    def update(self, instance, validated_data):
        new_password = validated_data.pop('new_password', None)
        current_password = validated_data.pop('current_password', None)

        if new_password:
            if not instance.check_password(current_password):
                raise serializers.ValidationError({
                    'current_password': 'Current password is incorrect.',
                })
            instance.set_password(new_password)

        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save()
        return instance


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email','first_name', 'middle_name', 'last_name', 'password']

    def create(self, validated_data):
        with transaction.atomic():
            user = User.objects.create_user(
                username=validated_data['username'],
                email=validated_data.get('email', ''),
                first_name=validated_data['first_name'],
                middle_name=validated_data.get('middle_name', ''),
                last_name=validated_data['last_name'],
            )
            user.set_password(validated_data['password'])
            user.save()
            return user

    def to_representation(self, instance):
        # Use UserSerializer to standardize output
        from .serializers import UserSerializer
        return UserSerializer(instance).data
    
class CollegeSerializer(serializers.ModelSerializer):
    class Meta:
        model = College
        fields = ['id', 'name']

class ProgramSerializer(serializers.ModelSerializer):
    college_name = serializers.CharField(source='college.name', read_only=True)

    class Meta:
        model = Program
        fields = ['id', 'name', 'college', 'college_name']

class UserDetailSerializer(serializers.ModelSerializer):
    college = serializers.SerializerMethodField()
    program = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'middle_name',
            'last_name',
            'role',
            'college',
            'program',
            'is_active',
        ]

    def get_program(self, obj):
        return obj.program.name if obj.program else None

    def get_college(self, obj):
        college = obj.college
        return college.name if college else None