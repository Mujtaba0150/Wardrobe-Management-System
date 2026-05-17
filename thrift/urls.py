from django.urls import path
from .views import (
    ThriftListingListCreateView, ThriftListingDetailView,
    MyListingsView, MarkSoldView, ChatView, WishlistView,
)

urlpatterns = [
    path('',                    ThriftListingListCreateView.as_view(), name='thrift-list'),
    path('<int:pk>/',           ThriftListingDetailView.as_view(),     name='thrift-detail'),
    path('my-listings/',        MyListingsView.as_view(),              name='my-listings'),
    path('<int:pk>/sold/',      MarkSoldView.as_view(),                name='mark-sold'),
    path('<int:pk>/chat/',      ChatView.as_view(),                    name='chat'),
    path('wishlist/',           WishlistView.as_view(),                name='wishlist'),
]
