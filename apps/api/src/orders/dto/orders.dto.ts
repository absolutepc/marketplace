import {
  IsArray,
  IsString,
  IsNumber,
  IsPositive,
  ValidateNested,
  IsObject,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

class CartItemDto {
  @IsString()
  variantId!: string;

  @IsNumber()
  @IsPositive()
  quantity!: number;
}

class ShippingAddressDto {
  @IsString()
  city!: string;

  @IsString()
  street!: string;

  @IsString()
  building!: string;

  @IsString()
  @MinLength(5)
  postalCode!: string;

  @IsString()
  recipientName!: string;

  @IsString()
  recipientPhone!: string;
}

export class CheckoutDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CartItemDto)
  items!: CartItemDto[];

  @IsObject()
  @ValidateNested()
  @Type(() => ShippingAddressDto)
  shippingAddress!: ShippingAddressDto;
}

export class ShipmentDto {
  @IsString()
  trackingNumber!: string;

  @IsString()
  carrier!: string;
}
