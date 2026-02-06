import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrderRequestId1770379000000 implements MigrationInterface {
  name = 'AddOrderRequestId1770379000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE orders
      ADD COLUMN request_id varchar(36)
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_orders_request_id" ON orders (request_id)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_orders_request_id"`);
    await queryRunner.query(`ALTER TABLE orders DROP COLUMN request_id`);
  }
}
