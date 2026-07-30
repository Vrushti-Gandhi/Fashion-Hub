// ─── Admin User ─────────────────────────────────────────
export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  profileImage?: string;
  isVerified?: boolean;
  isBlocked?: boolean;
  createdAt: string;
}

// ─── Product ─────────────────────────────────────────────
export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  discountPrice: number;
  images: string[];
  category: { _id: string; name: string } | string;
  sizes: string[];
  colors: string[];
  stock: number;
  sku: string;
  brand: string;
  ratings: number;
  reviewsCount: number;
  status: 'Active' | 'Inactive';
  isFeatured: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  createdAt: string;
}

// ─── Category ────────────────────────────────────────────
export interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
}

// ─── Order ───────────────────────────────────────────────
export type OrderStatus =
  | 'Placed' | 'Confirmed' | 'Processing' | 'Shipped'
  | 'Out for Delivery' | 'Delivered' | 'Cancelled'
  | 'Return Requested' | 'Refunded';

export interface OrderItem {
  product: string | Product;
  name: string;
  quantity: number;
  size: string;
  color: string;
  price: number;
  image: string;
}

export interface Order {
  _id: string;
  orderId?: string;
  user: AdminUser | null;
  customerPhone?: string;
  items: OrderItem[];
  shippingAddress: {
    street: string; city: string; state: string;
    postalCode: string; country: string;
  };
  paymentMethod: string;
  paymentStatus: 'Pending' | 'Completed' | 'Failed' | 'Refunded';
  orderStatus: OrderStatus;
  trackingNumber: string;
  trackingTimeline?: any[];
  cancelReason?: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  gst: number;
  grandTotal: number;
  notes: string;
  refundStatus: 'None' | 'Requested' | 'Processing' | 'Refunded';
  createdAt: string;
}

// ─── Banner ───────────────────────────────────────────────
export interface Banner {
  _id: string;
  title: string;
  subtitle?: string;
  image: string;
  link: string;
  isActive: boolean;
  displayOrder: number;
  startDate?: string;
  endDate?: string;
  createdAt: string;
}

// ─── Coupon ───────────────────────────────────────────────
export interface Coupon {
  _id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxUses: number;
  usedCount: number;
  expiryDate: string;
  isActive: boolean;
  createdAt: string;
}

// ─── Review ───────────────────────────────────────────────
export interface Review {
  _id: string;
  user: Pick<AdminUser, '_id' | 'name' | 'email'>;
  product: Pick<Product, '_id' | 'name' | 'images'>;
  rating: number;
  comment: string;
  status?: string;
  createdAt: string;
}

// ─── Dashboard Stats ─────────────────────────────────────
export interface DashboardStats {
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  totalRevenue: number;
  pendingOrders: number;
  confirmedOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  todayOrders: number;
  lowStockProducts: Product[];
  recentOrders: Order[];
  monthlySales: { _id: string; revenue: number; orders: number }[];
  topProducts: { _id: string; name: string; image: string; totalSold: number }[];
}

// ─── API Pagination ───────────────────────────────────────
export interface PaginatedResponse<T> {
  success: boolean;
  count: number;
  total: number;
  page: number;
  pages: number;
  data: T[];
}
