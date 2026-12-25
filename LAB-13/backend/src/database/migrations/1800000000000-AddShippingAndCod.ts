import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddShippingAndCod1800000000000 implements MigrationInterface {
  name = 'AddShippingAndCod1800000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE orders
        ADD COLUMN IF NOT EXISTS shipping_address JSONB,
        ADD COLUMN IF NOT EXISTS payment_method VARCHAR(30) NOT NULL DEFAULT 'cash_on_delivery',
        ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) NOT NULL DEFAULT 'pending';
    `);
    await queryRunner.query(`
      UPDATE orders SET payment_status = 'paid'
      WHERE status = 'delivered' AND payment_status = 'pending';
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE orders
        DROP COLUMN IF EXISTS payment_status,
        DROP COLUMN IF EXISTS payment_method,
        DROP COLUMN IF EXISTS shipping_address;
    `);
  }
}
