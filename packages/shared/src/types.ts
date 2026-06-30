export enum UserRole {
  BUYER = 'buyer',
  SELLER = 'seller',
  SELLER_STAFF = 'seller_staff',
  MODERATOR = 'moderator',
  ADMIN = 'admin',
}

export enum SellerStatus {
  PENDING_PAYMENT = 'pending_payment',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
}

export enum ProductStatus {
  DRAFT = 'draft',
  MODERATION = 'moderation',
  PUBLISHED = 'published',
  REJECTED = 'rejected',
}

export enum OrderStatus {
  CREATED = 'created',
  PAID = 'paid',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
  DISPUTE = 'dispute',
}

export enum SubOrderStatus {
  CREATED = 'created',
  PAID = 'paid',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
  DISPUTE = 'dispute',
}

export enum PaymentStatus {
  PENDING = 'pending',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export enum PaymentType {
  ORDER = 'order',
  SELLER_REGISTRATION = 'seller_registration',
}

export enum LedgerEntryType {
  SALE = 'sale',
  COMMISSION = 'commission',
  PAYOUT = 'payout',
  REFUND = 'refund',
  REGISTRATION_FEE = 'registration_fee',
}

export enum AnalyticsPeriod {
  MONTH = 'month',
  QUARTER = 'quarter',
  YEAR = 'year',
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
}
