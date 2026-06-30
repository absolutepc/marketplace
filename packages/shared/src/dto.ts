export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface UserDto {
  id: string;
  email: string;
  role: string;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
}

export interface SellerProfileDto {
  id: string;
  userId: string;
  shopName: string;
  legalType: string;
  inn: string;
  status: string;
  registeredAt?: string | null;
}

export interface CategoryDto {
  id: string;
  slug: string;
  name: string;
  parentId?: string | null;
  isAdult: boolean;
  children?: CategoryDto[];
}

export interface ProductVariantDto {
  id: string;
  sku: string;
  price: number;
  stock: number;
  attributes?: Record<string, string>;
}

export interface ProductDto {
  id: string;
  sellerId: string;
  categoryId: string;
  title: string;
  description: string;
  status: string;
  category?: CategoryDto;
  variants: ProductVariantDto[];
  images: { id: string; url: string; sortOrder: number }[];
  seller?: { shopName: string };
}

export interface OrderItemDto {
  id: string;
  variantId: string;
  sellerId: string;
  quantity: number;
  priceSnapshot: number;
  commissionRateSnapshot: number;
  commissionAmount: number;
  sellerAmount: number;
  productTitle: string;
}

export interface SubOrderDto {
  id: string;
  orderId: string;
  sellerId: string;
  status: string;
  items: OrderItemDto[];
  shipment?: {
    trackingNumber: string;
    carrier: string;
    shippedAt: string;
  };
}

export interface OrderDto {
  id: string;
  buyerId: string;
  status: string;
  totalAmount: number;
  shippingAddress: Record<string, string>;
  subOrders: SubOrderDto[];
  createdAt: string;
}

export interface LedgerEntryDto {
  id: string;
  type: string;
  amount: number;
  description: string;
  orderId?: string;
  createdAt: string;
}

export interface SellerBalanceDto {
  available: number;
  pending: number;
  totalEarned: number;
}

export interface AnalyticsSummaryDto {
  period: string;
  sellersCount: number;
  ordersCount: number;
  gmv: number;
  platformProfit: number;
  registrationRevenue: number;
  commissionRevenue: number;
  averageOrderValue: number;
}

export interface StockMovementDto {
  id: string;
  variantId: string;
  productTitle: string;
  previousStock: number;
  newStock: number;
  reason: string;
  createdAt: string;
}
