import { z } from 'zod';
import { FORBIDDEN_KEYWORDS } from './constants';

export const emailSchema = z.string().email('Некорректный email');
export const passwordSchema = z.string().min(8, 'Пароль минимум 8 символов');
export const phoneSchema = z.string().regex(/^\+?[0-9]{10,15}$/, 'Некорректный телефон').optional();

export const registerBuyerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100).optional(),
  phone: phoneSchema,
});

export const registerSellerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  shopName: z.string().min(2).max(200),
  legalType: z.enum(['ip', 'ooo']),
  inn: z.string().regex(/^[0-9]{10,12}$/, 'ИНН должен содержать 10 или 12 цифр'),
  phone: phoneSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});

export const createProductSchema = z.object({
  categoryId: z.string().uuid(),
  title: z.string().min(3).max(300),
  description: z.string().min(10).max(10000),
  variants: z.array(z.object({
    sku: z.string().min(1).max(100),
    price: z.number().positive(),
    stock: z.number().int().min(0),
    attributes: z.record(z.string()).optional(),
  })).min(1),
});

export const updateProductSchema = createProductSchema.partial();

export const cartItemSchema = z.object({
  variantId: z.string().uuid(),
  quantity: z.number().int().positive(),
});

export const checkoutSchema = z.object({
  items: z.array(cartItemSchema).min(1),
  shippingAddress: z.object({
    city: z.string().min(1),
    street: z.string().min(1),
    building: z.string().min(1),
    apartment: z.string().optional(),
    postalCode: z.string().min(5).max(10),
    recipientName: z.string().min(1),
    recipientPhone: z.string().min(10),
  }),
});

export const shipmentSchema = z.object({
  trackingNumber: z.string().min(1).max(100),
  carrier: z.string().min(1).max(100),
});

export const platformSettingsSchema = z.object({
  registrationFee: z.number().positive().optional(),
  defaultCommissionPercent: z.number().min(0).max(100).optional(),
});

export function containsForbiddenContent(text: string): boolean {
  const lower = text.toLowerCase();
  return FORBIDDEN_KEYWORDS.some((kw) => lower.includes(kw.toLowerCase()));
}

export type RegisterBuyerInput = z.infer<typeof registerBuyerSchema>;
export type RegisterSellerInput = z.infer<typeof registerSellerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
