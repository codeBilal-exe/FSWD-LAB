import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCatalogProducts1797000000000 implements MigrationInterface {
  name = 'AddCatalogProducts1797000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Retain this migration identity for databases that already recorded it.
    // New databases get only the single test item from InitialSchema.
    void queryRunner;
  }

  public async down(): Promise<void> {
    // Keep catalogue products and any customer activity attached to them.
  }
}
