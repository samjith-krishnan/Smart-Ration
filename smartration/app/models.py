from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
from datetime import timedelta
# Create your models here.


class User(AbstractUser):
    phone=models.PositiveBigIntegerField(null=True)
    address=models.TextField(null=True)
    aadhar_no=models.CharField(max_length=150,unique=True,null=True)
    age=models.PositiveIntegerField(null=True)

class CardCategoryModel(models.Model):
    name=models.CharField(max_length=200)

class CardModel(models.Model):
    category=models.ForeignKey(CardCategoryModel,on_delete=models.SET_NULL,null=True)
    rfid=models.CharField(max_length=150,unique=True,null=True,blank=True)
    owner=models.OneToOneField(User,on_delete=models.SET_NULL,null=True,blank=True)
    amount=models.PositiveIntegerField(default=0)


class ProductModel(models.Model):
    CATEGORY_CHOICE = (
        ('packed_items','Packed_items'),
        ('oil', 'Oil'),
        ('grains', 'Grains'),
        ('others', 'Others')
    )
    MEASUREMENT_CHOICE=(
        ('kg','Kg'),
        ('g', 'G'),
        ('l', 'L'),
        ('ml', 'Ml')  
    )
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICE, default='grains')
    measurement=models.CharField(max_length=50, choices=MEASUREMENT_CHOICE, default='g')
    name=models.TextField()
    in_stock=models.PositiveIntegerField()
    total=models.PositiveIntegerField()


class CategoryProductModel(models.Model):
    category=models.ForeignKey(CardCategoryModel,on_delete=models.CASCADE,null=True)
    product=models.ForeignKey(ProductModel,on_delete=models.CASCADE)
    quantity=models.PositiveIntegerField(default=1)
    price=models.PositiveIntegerField(default=0)


class CardMembersModel(models.Model):
    card=models.ForeignKey(CardModel,on_delete=models.CASCADE,null=True,related_name="members")
    user=models.OneToOneField(User,on_delete=models.SET_NULL,null=True)
    relation=models.CharField(max_length=150,null=True)
    

class HardwareModel(models.Model):
    hardware_id=models.CharField(max_length=100,unique=True)
    name=models.CharField(max_length=150)
    product=models.OneToOneField(ProductModel,on_delete=models.SET_NULL,null=True)
    is_assigned=models.BooleanField(default=False)

class OrderHistoryModel(models.Model):
    card=models.ForeignKey(CardModel,on_delete=models.CASCADE)
    date=models.DateTimeField(auto_now_add=True)
    product=models.ForeignKey(ProductModel,on_delete=models.CASCADE)
    quantity=models.PositiveIntegerField()
    amount=models.PositiveIntegerField()
    unit=models.CharField(max_length=50)



class OtpModel(models.Model):
    email = models.EmailField(unique=True)
    otp = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    checked=models.BooleanField(default=False)

    def is_expired(self):
        """OTP valid for 5 minutes"""
        return timezone.now() > self.created_at + timedelta(minutes=5)

    def __str__(self):
        return f"{self.email} - {self.otp}"