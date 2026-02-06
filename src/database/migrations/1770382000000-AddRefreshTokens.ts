import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRefreshTokens1770382000000 implements MigrationInterface {
  name = 'AddRefreshTokens1770382000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        token_hash varchar(64) NOT NULL,
        userId uuid NOT NULL,
        expires_at timestamptz NOT NULL,
        revoked_at timestamptz NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_refresh_tokens_hash"
      ON refresh_tokens (token_hash)
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_refresh_tokens_user"
      ON refresh_tokens ("userId")
    `);
    await queryRunner.query(`
      ALTER TABLE refresh_tokens
      ADD CONSTRAINT "FK_refresh_tokens_user"
      FOREIGN KEY ("userId") REFERENCES users(id)
      ON DELETE CASCADE
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE refresh_tokens DROP CONSTRAINT IF EXISTS "FK_refresh_tokens_user"`);
    await queryRunner.query(`DROP TABLE IF EXISTS refresh_tokens`);
  }
}
