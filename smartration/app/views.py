from django.shortcuts import render
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from .models import *
from .serializer import *
from rest_framework import authentication,permissions
from django.db import transaction
from rest_framework.generics import ListAPIView
from datetime import datetime
from django.utils import timezone
from rest_framework.authtoken.models import Token
from django.db.models import Sum, Count
from django.db.models.functions import TruncDate
from django.utils import timezone
from datetime import timedelta
import random
from django.core.mail import send_mail
from rest_framework import authentication,permissions
# Create your views here.

class CustomAuthToken(APIView):
    serializer_class = CustomAuthTokenSerializer

    def post(self, request, *args, **kwargs):
        try:
            serializer = self.serializer_class(data=request.data)
            serializer.is_valid(raise_exception=True)
            user = serializer.validated_data["user"]

            # Update last_login
            user.last_login = timezone.now()
            user.save(update_fields=["last_login"])

            token, _ = Token.objects.get_or_create(user=user)

            data = {
                "token": token.key,
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "is_superuser": user.is_superuser,
                
                },
            }
            return Response(data)
        except Exception as e:
            return Response(str(e),status=status.HTTP_400_BAD_REQUEST)

class UserView(APIView):

    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAdminUser]

    def post(self,request,*args,**kw):
        instance=UserSerializer(data=request.data)
        if instance.is_valid():
            instance.save()
            return Response({"message":"User Registration Success","data":instance.data})
        else:
            return Response({"message":"User Registration Failed","error":instance.errors},status=status.HTTP_400_BAD_REQUEST)
        
    def get(self,request,*args,**kw):
        try:
            instance=UserViewSerializer(User.objects.filter(is_superuser=False),many=True)
            return Response({"message":"User get Successfully","data":instance.data})
        except Exception as e:
            return Response({"message":"Error Getting Users","error":str(e)},status=status.HTTP_400_BAD_REQUEST)
        
    def put(self,request,*args,**kw):
        id=self.kwargs.get('id')
        try:
            user=get_object_or_404(User,id=id)
            instance=UserViewSerializer(user,data=request.data ,partial=True)
            if instance.is_valid():
               instance.save()
               return Response({"message":"User Updated Successfully","data":instance.data})
            else:
               return Response({"message":"User updation Failed","error":instance.errors},status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"message":"Error updating Users","error":str(e)},status=status.HTTP_400_BAD_REQUEST)
        

    def delete(self,request,*args,**kw):
        
        try:
            id=self.kwargs.get('id')
            user=get_object_or_404(User,id=id)
            user.delete()

            return Response({"message":"User Deleted Successfully"})

        except Exception as e:
            return Response({"message":"Error Deleting User","error":str(e)},status=status.HTTP_400_BAD_REQUEST)


class CategoryView(APIView):
    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAdminUser]
    def post(self,request,*args,**kw):
        instance=CategorySerializer(data=request.data)
        if instance.is_valid():
            instance.save()
            return Response({"message":"Category added","data":instance.data})
        else:
            return Response({"message":"failed to add Categroy","error":instance.errors},status=status.HTTP_400_BAD_REQUEST)
        
    def get(self, request):
        categories = CardCategoryModel.objects.prefetch_related(
    'categoryproductmodel_set__product'
)
        serializer = CategoryWithProductsSerializer(categories, many=True)
        return Response(data=serializer.data)
        

    def put(self,request,*args,**kw):
        id=self.kwargs.get('id')
        try:
            category=get_object_or_404(CardCategoryModel,id=id)

            instance=CategorySerializer(category,data=request.data ,partial=True)
            if instance.is_valid():
               instance.save()
               return Response({"message":"Category Updated Successfully","data":instance.data})
            else:
               return Response({"message":"Category updation Failed","error":instance.errors},status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"message":"Error updating Category","error":str(e)},status=status.HTTP_400_BAD_REQUEST)
        

    def delete(self,request,*args,**kw):
        
        try:
            id=self.kwargs.get('id')
            category=get_object_or_404(CardCategoryModel,id=id)
            category.delete()

            return Response({"message":"Category Deleted Successfully"})

        except Exception as e:
            return Response({"message":"Error Deleting Category","error":str(e)},status=status.HTTP_400_BAD_REQUEST)


class ProductView(APIView):
    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAdminUser]
    def post(self,request,*args,**kw):
        instance=ProductSerializer(data=request.data)
        total=request.data.get('total')
        if instance.is_valid():
            instance.save(in_stock=total)
            return Response({"message":"Product added","data":instance.data})
        else:
            return Response({"message":"failed to add Product","error":instance.errors},status=status.HTTP_400_BAD_REQUEST)
        
    def get(self,request,*args,**kw):
        try:
            instance=ProductSerializer(ProductModel.objects.all(),many=True)
            return Response({"message":"Product get Successfully","data":instance.data})
        except Exception as e:
            return Response({"message":"Error Getting Product","error":str(e)},status=status.HTTP_400_BAD_REQUEST)
        

    def put(self,request,*args,**kw):
        id=self.kwargs.get('id')
        try:
            product=get_object_or_404(ProductModel,id=id)            
            instance=ProductSerializer(product,data=request.data ,partial=True)
            if instance.is_valid():
               instance.save()
               return Response({"message":"product Updated Successfully","data":instance.data})
            else:
               return Response({"message":"Product updation Failed","error":instance.errors},status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"message":"Error updating Product","error":str(e)},status=status.HTTP_400_BAD_REQUEST)
        

    def delete(self,request,*args,**kw):
        
        try:
            id=self.kwargs.get('id')
            product=get_object_or_404(ProductModel,id=id)
            product.delete()
            return Response({"message":"Product Deleted Successfully"})
        except Exception as e:
            return Response({"message":"Error Deleting Product","error":str(e)},status=status.HTTP_400_BAD_REQUEST)
    


class ProductRestockview(APIView):
    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAdminUser]
    def put(self,request,*args,**kw):
        id=self.kwargs.get('id')
        try:
            product=get_object_or_404(ProductModel,id=id)   
            stock=request.data.get('in_stock')
            status=request.data.get('restock')
            if not status:
                product.in_stock=product.total
                product.save() 
                return Response({"message":"Product Stock Updated Successfully"})

            current=stock + product.in_stock
            if current<=product.total:
                product.in_stock=current
            else:
                product.total=(current-product.total)+(product.total)
            product.save()

            return Response({"message":"product Stock Updated Successfully"})

        except Exception as e:
            return Response({"message":"Error updating Product","error":str(e)},status=status.HTTP_400_BAD_REQUEST)


class CategoryProductAddView(APIView):
    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAdminUser]
    def post(self, request, *args, **kw):
        category_id = kw.get('category_id')

        try:
            category = get_object_or_404(CardCategoryModel, id=category_id)

            products = request.data.get('product', [])

            if not products:
                return Response(
                    {"message": "No products provided"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            with transaction.atomic():
                for p in products:
                    CategoryProductModel.objects.create(
                        product_id=p.get("product"),  
                        quantity=p.get("quantity"),
                        price=p.get("price"),
                        category=category
                    )

            return Response(
                {"message": "Products added successfully"},
                status=status.HTTP_201_CREATED
            )

        except Exception as e:
            return Response(
                {"message": "Error Adding Product to Category", "error": str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class CategoryProductView(APIView):
    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAdminUser]

    def get(self,request,*args,**kw):
        try:
            instance=ProductCategoryViewSerializer(CategoryProductModel.objects.all(),many=True)
            return Response({"message":"Product get Successfully","data":instance.data})
        except Exception as e:
            return Response({"message":"Error Getting Product","error":str(e)},status=status.HTTP_400_BAD_REQUEST)
        

    def put(self,request,*args,**kw):
        id=self.kwargs.get('id')
        try:
            product=get_object_or_404(CategoryProductModel,id=id)
            instance=ProductCategorySerializer(product,data=request.data ,partial=True)
            if instance.is_valid():
               instance.save()
               return Response({"message":"category product Updated Successfully","data":instance.data})
            else:
               return Response({"message":"category Product updation Failed","error":instance.errors},status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"message":"Error updating category Product","error":str(e)},status=status.HTTP_400_BAD_REQUEST)

class CategoryProductUpdate(APIView):
    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAdminUser]
    def post(self,request,*args,**kw):
        id=self.kwargs.get('id')
        category=get_object_or_404(CardCategoryModel,id=id)
        products = request.data.get('product', [])
        existing=CategoryProductModel.objects.filter(category=category).delete()

        if not products:
                return Response(
                    {"message": "No products provided"},
                    status=status.HTTP_400_BAD_REQUEST
                )

        with transaction.atomic():
                for p in products:
                    CategoryProductModel.objects.create(
                        product_id=p.get("product"),  
                        quantity=p.get("quantity"),
                        price=p.get("price"),
                        category=category
                    )

        return Response(
                {"message": "Products added successfully"},
                status=status.HTTP_201_CREATED
            )
    def delete(self,request,*args,**kw):
        product=get_object_or_404(CategoryProductModel,id=kw.get('id'))
        product.delete()
        return Response(
                {"message": "Products Deleted successfully"},
                status=status.HTTP_201_CREATED
            )
    
        
class AddRationCard(APIView):
    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAuthenticated]
    def post(self, request, *args, **kwargs):
        serializer = RationCardSerializer(data=request.data)

        if serializer.is_valid():
            try:
                with transaction.atomic():  
                    card = serializer.save()
                    users = request.data.get('users', [])

                    for user_id in users:
                        CardMembersModel.objects.create(
                            card=card,
                            user_id=user_id  
                        )
                return Response(
                    {"message": "Ration card created successfully"},
                    status=status.HTTP_201_CREATED
                )
            except Exception as e:
                return Response(
                    {"error": str(e)},
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:
             return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        

    def put(self, request, *args, **kwargs):
        try:
            try:
                id=self.kwargs.get('id')

                card = CardModel.objects.get(id=id)
            except CardModel.DoesNotExist:
                return Response(
                    {"error": "Card not found"},
                    status=status.HTTP_404_NOT_FOUND
                )

            serializer = CardUpdateSerializer(
                card,
                data=request.data,
                partial=True  
            )

            if serializer.is_valid():
                serializer.save()
                return Response({"message": "Card updated successfully"})

            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
                return Response(
                    {"error": str(e)},
                    status=status.HTTP_400_BAD_REQUEST
                )


    def delete(self,request,*args,**kw):
        try:
            id=self.kwargs.get('id')

            card = CardModel.objects.get(id=id)
            card.delete()
            return Response({"message": "Card deleted successfully"})

        except CardModel.DoesNotExist:
            return Response(
                {"error": "Card not found"},
                status=status.HTTP_404_NOT_FOUND
            )
    

    


class CardListView(ListAPIView):
    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAdminUser]
    queryset = CardModel.objects.all().select_related(
        "owner", "category"
    ).prefetch_related("members__user")

    serializer_class = CardViewSerializer



class HardwareView(APIView):
    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAdminUser]
    def post(self,request,*args,**kw):
        instance=HardwareSerializer(data=request.data)
        if instance.is_valid():
            instance.save()
            return Response({"message":"Hardware added","data":instance.data})
        else:
            return Response({"message":"Failed to add Hardware","error":instance.errors},status=status.HTTP_400_BAD_REQUEST)
        
    def get(self,request,*args,**kw):
        try:
            instance=HardwareViewSerializer(HardwareModel.objects.all(),many=True)
            return Response({"message":"Hardware get Successfully","data":instance.data})
        except Exception as e:
            return Response({"message":"Error Getting Hardware","error":str(e)},status=status.HTTP_400_BAD_REQUEST)
        
    def put(self,request,*args,**kw):
        id=self.kwargs.get('id')
        try:
            hardware=get_object_or_404(HardwareModel,id=id)
            instance=HardwareSerializer(hardware,data=request.data ,partial=True)
            if instance.is_valid():
               product=instance.save()
               if product.product:
                   product.is_assigned=True
               else:
                   product.is_assigned=False
               product.save()
            
               return Response({"message":"Hardware Updated Successfully","data":instance.data})
            else:
               return Response({"message":"Hardware updation Failed","error":instance.errors},status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"message":"Error updating Hardware","error":str(e)},status=status.HTTP_400_BAD_REQUEST)
        

    def delete(self,request,*args,**kw):
        
        try:
            id=self.kwargs.get('id')
            hardware=get_object_or_404(HardwareModel,id=id)
            hardware.delete()

            return Response({"message":"Hardware Deleted Successfully"})

        except Exception as e:
            return Response({"message":"Error Deleting Hardware","error":str(e)},status=status.HTTP_400_BAD_REQUEST)
        

class HardwareApi(APIView):
    def post(self,request,*args,**kw):
        try:
            hwid=kw.get('hwid')
            hardware=get_object_or_404(HardwareModel,hardware_id=hwid)
            rfid=request.data.get('rfid')
            card=CardModel.objects.filter(rfid=rfid).first()

            if not card:
                return Response({"message":" Invalid rfid","code":'1'},status=status.HTTP_400_BAD_REQUEST)
            now=datetime.now()
            booking = OrderHistoryModel.objects.filter(
            card=card,
            date__year=now.year,
            date__month=now.month,
            product=hardware.product
        ).exists()
            
            if booking:

                return Response({'message':'already booked',"code":'4'},status=status.HTTP_400_BAD_REQUEST)

            else:
                category=CategoryProductModel.objects.filter(category=card.category,product=hardware.product).first()
                if not category:
                    return Response({"message":" NO Product Assigned to this Hardware","code":'5'},status=status.HTTP_400_BAD_REQUEST)
                product=category.product
                if category.quantity<=product.in_stock:

                    if card.amount>=category.price:
                        product.in_stock-=category.quantity
                        card.amount-=category.price
                        card.save()
                        product.save()

                        OrderHistoryModel.objects.create(card=card,product=category.product,quantity=category.quantity,amount=category.price,unit=category.product.measurement)

                        return Response({' wieght':category.quantity})
                    else:
                        return Response({"message":"insufficient balance","code":'2'},status=status.HTTP_400_BAD_REQUEST)
                return Response({'message':' out of stock',"code":'3'},status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"message":"Error Occured","error":str(e)},status=status.HTTP_400_BAD_REQUEST)
        
class HistoryView(APIView):
    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAdminUser]
    def get(self,request,*args,**kw):
        instance=HistorySerializer(OrderHistoryModel.objects.all(),many=True)
        return Response(data=instance.data)
        


class UnassignedProducts(APIView):
    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAdminUser]
    def get(self,request,*args,**kw):
        products=ProductModel.objects.filter(hardwaremodel__isnull=True)
        serializer=ProductSerializer(products,many=True)
        return Response({"message":"Product fething success","data":serializer.data})


class LoggedUser(APIView):
    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAuthenticated]
    def get(self,request,*args,**kw):
        
        user = get_object_or_404(User,id=request.user.id)
        card = CardModel.objects.filter(
            members__user=user
        ).select_related(
            "owner", "category"
        ).prefetch_related(
            "members__user"
        ).distinct().first()

        return Response({
            "user": UserViewSerializer(user).data,
            "card": CardViewSerializer(card).data if card else None
        })


class MonthlyQuotaView(APIView):

    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAuthenticated]


    def get(self, request):
        user = get_object_or_404(User,id=request.user.id)

        try:
     
            card = CardModel.objects.get(owner=user)
            category = card.category
            
      
            assigned_products = CategoryProductModel.objects.filter(category=category)
            
      
            current_month = timezone.now().month
            current_year = timezone.now().year
            orders = OrderHistoryModel.objects.filter(
                card=card, 
                date__month=current_month, 
                date__year=current_year
            )

            quota_data = []

            for item in assigned_products:
          
                order_entry = orders.filter(product=item.product).first()
                
                status = "Collected" if order_entry else "Pending"
                order_date = order_entry.date.strftime("%b %d") if order_entry else "-"

                quota_data.append({
                    "name": item.product.name,
                    "qty": f"{item.quantity}{item.product.measurement}",
                    "status": status,
                    "date": order_date,
                    "price": item.price 
                })

            return Response({
                "month": timezone.now().strftime("%B"),
                "year": current_year,
                "quota": quota_data
            })

        except CardModel.DoesNotExist:
            return Response({"error": "No ration card found for this user"}, status=404)
        
class NotCardUsers(APIView):
    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAdminUser]
    def get(self,request,*args,**kw):
        try:
            users = User.objects.filter(
            cardmodel__isnull=True, 
            cardmembersmodel__isnull=True,
            is_staff=False 
        )
            instance=UserViewSerializer(users,many=True)
            return Response({"message":"User get Successfully","data":instance.data})
        except Exception as e:
            return Response({"message":"Error Getting Users","error":str(e)},status=status.HTTP_400_BAD_REQUEST)
        

class DashboardStatsView(APIView):
    authentication_classes=[authentication.TokenAuthentication]
    permission_classes=[permissions.IsAdminUser]
    def get(self, request):
        now = timezone.now()
        
        def get_bar_data(days):
            start_date = now - timedelta(days=days)
            stats = OrderHistoryModel.objects.filter(date__gte=start_date) \
                .values('product__name') \
                .annotate(value=Sum('quantity')) \
                .order_by('-value')
            
            return [{'name': s['product__name'], 'value': s['value']} for s in stats]

        def get_line_data():
            start_date = now - timedelta(days=6) # 7 days including today
            stats = OrderHistoryModel.objects.filter(date__gte=start_date) \
                .annotate(day=TruncDate('date')) \
                .values('day') \
                .annotate(count=Count('id')) \
                .order_by('day')

            # Create a dict of existing data
            data_dict = {s['day'].strftime('%d/%m'): s['count'] for s in stats}
            
            # Fill in gaps for days with 0 orders
            line_data = []
            for i in range(7):
                d = (start_date + timedelta(days=i)).strftime('%d/%m')
                line_data.append({
                    'date': d,
                    'count': data_dict.get(d, 0)
                })
            return line_data
        
        def get_Count():
            user=User.objects.filter(is_superuser=False).count()
            card=CardModel.objects.all().count()
            hardware=HardwareModel.objects.all().count()
            data={
                'user':user,
                'hardware':hardware,
                'card':card
            }
            return data


        return Response({
            'barDataOptions': {
                '7days': get_bar_data(7),
                'month': get_bar_data(30),
            },
            'lineData': get_line_data(),
            'count':get_Count()
        })




def emailsend(email, otp):
    try:
        OtpModel.objects.filter(email=email).all().delete()
        OtpModel.objects.create(email=email, otp=otp)

        send_mail(
            subject="OTP Verification - Smart Ration",
            message=f"Your one-time password is {otp}. It will expire in 5 minutes. Do not share it with anyone.",
            from_email="softemailsoftemail@gmail.com",
            recipient_list=[email],
            fail_silently=False,
        )
        return True
    except Exception as e:
        print(f"Email sending failed: {e}")
        return False
    
class EmailSending(APIView):
    def post(self, request):
        email = request.data.get("email")
        if not email:
            return Response({"error": "Email is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        user=get_object_or_404(User,email=email)
        otp = random.randint(1000, 9999)
        sent = emailsend(email, otp)

        if sent:
            return Response({"status": "success", "message": "OTP sent successfully"})
        else:
            return Response({"status": "error", "message": "Failed to send email"}, status=500)


class VerifyOtp(APIView):
    def post(self, request):
        email = request.data.get("email")
        otp = request.data.get("otp")

        if not email or not otp:
            return Response({"status": "error", "message": "Email and OTP are required"}, status=400)

        try:
            otp_entry = OtpModel.objects.get(email=email, otp=otp)
        except OtpModel.DoesNotExist:
            return Response({"status": "error", "message": "Invalid OTP"}, status=400)

        if otp_entry.is_expired():
            otp_entry.delete()
            return Response({"status": "error", "message": "OTP expired"}, status=400)


        otp_entry.checked=True
        otp_entry.save()
        return Response({"status": "success", "message": "OTP verified"})


class ResetPassword(APIView):
    def post(self, request):
        email = request.data.get("email")
        otp = request.data.get("otp") 
        new_password = request.data.get("new_password")

        if not email or not new_password:
            return Response(
                {"status": "error", "message": "Email and password are required"},
                status=400
            )

        try:
            user = User.objects.get(email=email)
            otpmodel=OtpModel.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {"status": "error", "message": "User not found"},
                status=404
            )
        if otpmodel.checked:
            user.set_password(new_password)
            user.save()
            return Response({"status": "success", "message": "Password reset successful"})
        else:
            return Response(
                {"status": "error", "message": "Otp not checked"},
                status=404
            )

