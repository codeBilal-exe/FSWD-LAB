import { IsInt, IsNumber, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class ProductDto {
  @IsString() @MinLength(2) name!: string;
  @IsString() @MinLength(2) category!: string;
  @IsOptional() @IsString() description?: string;
  @IsNumber() @Min(0) price!: number;
  @IsOptional() @IsInt() @Min(0) stock?: number;
}

export class UpdateProductDto {
  @IsOptional() @IsString() @MinLength(2) name?: string;
  @IsOptional() @IsString() @MinLength(2) category?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsNumber() @Min(0) price?: number;
  @IsOptional() @IsInt() @Min(0) stock?: number;
}

export class CartItemDto {
  @IsInt() @Min(1) productId!: number;
  @IsOptional() @IsInt() @Min(1) quantity?: number;
}

export class UpdateCartItemDto {
  @IsInt() @Min(1) quantity!: number;
}

export class ReviewDto {
  @IsInt() @Min(1) productId!: number;
  @IsInt() @Min(1) @Max(5) rating!: number;
  @IsString() @MinLength(2) comment!: string;
}
