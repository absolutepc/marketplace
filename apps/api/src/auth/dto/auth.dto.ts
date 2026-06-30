import { IsEmail, IsEnum, IsOptional, IsString, MinLength, Matches } from 'class-validator';

export class RegisterBuyerDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsString()
  @MinLength(1)
  firstName!: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsString()
  phone?: string;
}

export class RegisterSellerDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsString()
  @MinLength(2)
  shopName!: string;

  @IsEnum(['ip', 'ooo'])
  legalType!: 'ip' | 'ooo';

  @IsString()
  @Matches(/^[0-9]{10,12}$/)
  inn!: string;

  @IsOptional()
  @IsString()
  phone?: string;
}

export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;
}

export class RefreshTokenDto {
  @IsString()
  refreshToken!: string;
}
