from rest_framework import serializers
from .models import *
from django.db import transaction
from django.contrib.auth import authenticate
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model=User
        fields=['first_name','username','password','email','phone','address','aadhar_no','age']

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)
    
class UserViewSerializer(serializers.ModelSerializer):
    class Meta:
        model=User
        fields=['id','first_name','email','phone','address','aadhar_no','age']


class ProductSerializer(serializers.ModelSerializer):
    in_stock=serializers.CharField(read_only=True)
    class Meta:
        model=ProductModel
        fields='__all__'


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model=CardCategoryModel
        fields='__all__'


class ProductCategorySerializer(serializers.ModelSerializer):

    class Meta:
        model=CategoryProductModel
        fields='__all__'

class ProductCategoryViewSerializer(serializers.ModelSerializer):
    product=ProductSerializer()
    category=CategorySerializer()
    class Meta:
        model=CategoryProductModel
        fields='__all__'


class RationCardSerializer(serializers.ModelSerializer):
    class Meta:
        model=CardModel
        fields='__all__'


class CardMembersSerializer(serializers.ModelSerializer):
    relation=serializers.CharField(read_only=True)
    class Meta:
        model=CardMembersModel
        fields='__all__'

class CardUpdateSerializer(serializers.ModelSerializer):
    members = serializers.ListField(write_only=True, required=False)

    class Meta:
        model = CardModel
        fields = ['category', 'rfid', 'owner', 'members','amount']

    def update(self, instance, validated_data):
        members = validated_data.pop('members', None)

        with transaction.atomic():
            # Update card fields
            for attr, value in validated_data.items():
                setattr(instance, attr, value)
            instance.save()

            if members is not None:
                # Delete old members
                CardMembersModel.objects.filter(card=instance).delete()

                # Create new members
                for member in members:
                    CardMembersModel.objects.create(
                        card=instance,
                        user_id=member.get("user_id"),
                        relation=member.get("relation")
                    )

        return instance
    


class CardViewSerializer(serializers.ModelSerializer):
    owner = UserViewSerializer()
    category = CategorySerializer()
    members = serializers.SerializerMethodField()

    class Meta:
        model = CardModel
        fields = ['id', 'rfid','amount' ,'category', 'owner', 'members']

    def get_members(self, obj):
        members = obj.members.all()
        return [
            {
                "id": m.id,
                "relation": m.relation,
                "user": {
                    "id": m.user.id if m.user else None,
                    "first_name": m.user.first_name if m.user else None,
                    "email": m.user.email if m.user else None,
                }
            }
            for m in members
        ]
    



class HardwareSerializer(serializers.ModelSerializer):

    class Meta:
        model=HardwareModel
        fields='__all__'


class HardwareViewSerializer(serializers.ModelSerializer):
    product=ProductSerializer()

    class Meta:
        model=HardwareModel
        fields='__all__'



class CustomAuthTokenSerializer(serializers.Serializer):
    username = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)

    def validate(self, attrs):
        username = attrs.get('username')
        password = attrs.get('password')

        user = authenticate(username=username, password=password)
        if not user:
            raise serializers.ValidationError("Invalid username or password")
        if not user.is_active:
            raise serializers.ValidationError("User account is disabled")
        attrs['user'] = user
        return attrs
    

class CategoryProductItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer()

    class Meta:
        model = CategoryProductModel
        fields = ['id', 'product', 'quantity', 'price']

class CategoryWithProductsSerializer(serializers.ModelSerializer):
    products = CategoryProductItemSerializer(
        source='categoryproductmodel_set',
        many=True,
        read_only=True
    )

    class Meta:
        model = CardCategoryModel
        fields = ['id', 'name', 'products']


class HistorySerializer(serializers.ModelSerializer):
    product=ProductSerializer()

    class Meta:
        model=OrderHistoryModel
        fields='__all__'