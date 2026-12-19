import { IsIn } from 'class-validator';

export const ORDER_STATUSES = ['processing', 'shipped', 'delivered', 'cancelled'] as const;

export class UpdateOrderStatusDto {
  @IsIn(ORDER_STATUSES)
  status!: (typeof ORDER_STATUSES)[number];
}
