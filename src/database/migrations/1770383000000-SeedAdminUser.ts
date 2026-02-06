import { MigrationInterface, QueryRunner } from 'typeorm';
import * as bcrypt from 'bcrypt';

export class SeedAdminUser1770383000000 implements MigrationInterface {
  name = 'SeedAdminUser1770383000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const email = 'admin@food.com';
    const existing = await queryRunner.query(
      `SELECT id FROM users WHERE email = $1 LIMIT 1`,
      [email],
    );
    if (existing.length > 0) {
      return;
    }

    const passwordHash = await bcrypt.hash('Admin@123', 10);
    await queryRunner.query(
      `
      INSERT INTO users (name, email, password_hash, role, created_at, updated_at)
      VALUES ($1, $2, $3, $4, NOW(), NOW())
      `,
      ['Admin User', email, passwordHash, 'admin'],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM users WHERE email = $1`, ['admin@food.com']);
  }
}
