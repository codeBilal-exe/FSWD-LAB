import { MigrationInterface, QueryRunner } from 'typeorm';

export class ProductImageUrls1798000000000 implements MigrationInterface {
  name = 'ProductImageUrls1798000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT');
    await queryRunner.query([
      'UPDATE products',
      'SET image_url = seed.image_url',
      'FROM (VALUES',
      "  ('Studio Wireless Headphones', 'https://images.unsplash.com/photo-1505740106531-4243f3831c78?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Everyday Carry Tote', 'https://images.unsplash.com/photo-1548863227-3af567fc3b27?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Form Everyday Watch', 'https://images.unsplash.com/photo-1770068753173-be09b0fdb43c?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Move Everyday Sneakers', 'https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Pocket Film Camera', 'https://images.unsplash.com/photo-1516962126636-27ad087061cc?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Halo Portable Lamp', 'https://images.unsplash.com/photo-1517862774645-dd398fbfaffa?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Cloud Knit Throw', 'https://images.unsplash.com/photo-1737061335319-c31e624d695e?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Arc Ceramic Mug Set', 'https://images.unsplash.com/photo-1586011591237-2772414429d2?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Nordic Desk Chair', 'https://images.unsplash.com/photo-1748887522257-bf1053e860f9?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Pocket Power Bank', 'https://images.unsplash.com/photo-1760708825913-65a50b3dc39b?auto=format&fit=crop&w=1200&q=80'),",
      "  ('Minimal Steel Bottle', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=80')",
      ') AS seed(name, image_url)',
      'WHERE LOWER(products.name) = LOWER(seed.name)',
    ].join('\n'));
    await queryRunner.query(
      "UPDATE products SET image_url = 'https://images.unsplash.com/photo-1505740106531-4243f3831c78?auto=format&fit=crop&w=1200&q=80' WHERE image_url IS NULL OR BTRIM(image_url) = ''",
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE products DROP COLUMN IF EXISTS image_url');
  }
}
