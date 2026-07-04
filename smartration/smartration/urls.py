"""
URL configuration for smartration project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from rest_framework.routers import DefaultRouter
from app.views import *


urlpatterns = [
    path('admin/', admin.site.urls),
    path('login/',CustomAuthToken.as_view(),name='login'),
    path('user',UserView.as_view(),name='userview')  ,#user register,get
    path('user/<int:id>/',UserView.as_view(),name='userview-update')  ,#user update,delete
    path('category',CategoryView.as_view(),name='category')  ,#category view
    path('category/<int:id>/',CategoryView.as_view(),name='category-update')  ,#category update,delete
    path('product',ProductView.as_view(),name='product')  ,#product view,add
    path('product/<int:id>/',ProductView.as_view(),name='product-update')  ,#product update,delete
    path('category/<int:category_id>/product',CategoryProductAddView.as_view(),name='category-product-add')  ,#category product add
    path('category/product/view',CategoryProductView.as_view(),name='category-product-view')  ,#category product view
    path('category/product/<int:id>/update',CategoryProductView.as_view(),name='category-product-update')  ,#category product update
    path('ration/card/add',AddRationCard.as_view(),name='addrationcard')  ,#ration card add
    path('ration/card/<int:id>/update',AddRationCard.as_view(),name='addrationcard-update')  ,#ration card view,add
    path("cards/view", CardListView.as_view(), name="card-list"),
    path('hardware',HardwareView.as_view(),name='hardware')  ,#hardware view,add
    path('hardware/<int:id>/',HardwareView.as_view(),name='hardware-update')  ,#hardware delete,update
    path('machine/<str:hwid>',HardwareApi.as_view(),name='hardwareapip')  ,
    path('category/<int:id>/product/add',CategoryProductUpdate.as_view(),name='category-product-updatingadd')  ,#category product uptating
    path('product/<int:id>/stock/update',ProductRestockview.as_view(),name='product-update-stock') ,#product stock update
    path('product/unassigned',UnassignedProducts.as_view(),name='unassigned-product'),
    path('history',HistoryView.as_view(),name='history')  ,# order total history
    path('user/logged',LoggedUser.as_view(),name='loggeduser')  ,# order total history
    path('user/monthly/quota',MonthlyQuotaView.as_view(),name='monthlyquota')  ,# order total history
    path('user/notassigned',NotCardUsers.as_view(),name='notcardusers')  ,# order total history
    path('dashboard',DashboardStatsView.as_view(),name='dashboard')  ,# order total history

    path("send-email-otp/", EmailSending.as_view(), name="send-email-otp"),
    path("verify-otp/", VerifyOtp.as_view(), name="verify-otp"),
    path("reset-password/", ResetPassword.as_view(), name="reset-password"),
    









]
