from rest_framework import serializers

from biometrics.models import FaceVerificationLog


class FaceVerificationLogSerializer(serializers.ModelSerializer):
    voter_username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = FaceVerificationLog
        fields = [
            'id',
            'voter_username',
            'success',
            'confidence_score',
            'distance',
            'ip_address',
            'note',
            'created_at',
        ]
