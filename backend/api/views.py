from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from django.shortcuts import get_object_or_404
from users.models import User
from properties.models import Property
from favourites.models import Favourite
from .serializers import (
    UserRegistrationSerializer,
    UserLoginSerializer,
    UserSerializer,
    PropertySerializer,
    FavouriteSerializer,
    FavouriteCreateSerializer,
)


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)


class LoginView(TokenObtainPairView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        return Response({
            'user': UserSerializer(serializer.user).data,
            'tokens': {
                'refresh': str(serializer.validated_data['refresh']),
                'access': str(serializer.validated_data['access']),
            }
        })


class CurrentUserView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class PropertyListView(generics.ListAPIView):
    queryset = Property.objects.all()
    serializer_class = PropertySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class FavouriteListView(generics.ListAPIView):
    serializer_class = FavouriteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Favourite.objects.filter(user=self.request.user)


class FavouriteCreateView(generics.CreateAPIView):
    serializer_class = FavouriteCreateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def create(self, request, *args, **kwargs):
        property_id = kwargs.get('property_id')
        property_obj = get_object_or_404(Property, id=property_id)
        
        data = {'property': property_obj.id}
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        
        favourite = Favourite.objects.create(user=request.user, property=property_obj)
        
        return Response(
            FavouriteSerializer(favourite).data,
            status=status.HTTP_201_CREATED
        )


class FavouriteDeleteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, property_id):
        property_obj = get_object_or_404(Property, id=property_id)
        
        favourite = Favourite.objects.filter(user=request.user, property=property_obj).first()
        
        if not favourite:
            return Response(
                {'detail': 'Property not in your favourites.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        favourite.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
