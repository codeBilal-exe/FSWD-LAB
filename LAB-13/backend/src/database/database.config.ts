import { DataSourceOptions } from 'typeorm';
import { CartItemEntity } from './entities/cart-item.entity';
import { CustomerEntity } from './entities/customer.entity';
import { OrderItemEntity } from './entities/order-item.entity';
import { OrderEntity } from './entities/order.entity';
import { ProductEntity } from './entities/product.entity';
import { ReviewEntity } from './entities/review.entity';
import { UserEntity } from './entities/user.entity';
import { AddCatalogProducts1797000000000 } from './migrations/1797000000000-AddCatalogProducts';
import { InitialSchema1764547200000 } from './migrations/1764547200000-InitialSchema';
import { ProductImageUrls1798000000000 } from './migrations/1798000000000-ProductImageUrls';
import { AddShippingAndCod1800000000000 } from './migrations/1800000000000-AddShippingAndCod';

export function databaseOptions(): DataSourceOptions {
  const databaseUrl = process.env.DATABASE_URL;
  const sslEnabled = process.env.DB_SSL === 'true' || Boolean(databaseUrl);

  return {
    type: 'postgres',
    ...(databaseUrl
      ? { url: databaseUrl }
      : {
          host: process.env.DB_HOST || 'localhost',
          port: Number(process.env.DB_PORT) || 5432,
          database: process.env.DB_NAME || '241914_Ecommerce',
          username: process.env.DB_USER || 'postgres',
          password: process.env.DB_PASSWORD || '',
        }),
    ssl: sslEnabled ? { rejectUnauthorized: false } : false,
    entities: [
      UserEntity,
      CustomerEntity,
      ProductEntity,
      ReviewEntity,
      CartItemEntity,
      OrderEntity,
      OrderItemEntity,
    ],
    migrations: [
      InitialSchema1764547200000,
      AddCatalogProducts1797000000000,
      ProductImageUrls1798000000000,
      AddShippingAndCod1800000000000,
    ],
    // Tables are owned by the migration (same SQL as scripts/db-migrate.js), never by synchronize.
    synchronize: false,
    migrationsRun: true,
    logging: process.env.DB_LOGGING === 'true',
  };
}
