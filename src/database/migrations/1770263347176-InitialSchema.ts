import {
    MigrationInterface,
    QueryRunner,
    Table,
    TableForeignKey,
    TableIndex,
    TableUnique,
  } from 'typeorm';
  
  export class InitialSchema1770263347176 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');

        await queryRunner.createTable(
        new Table({
          name: 'users',
          columns: [
            { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
            { name: 'name', type: 'varchar', length: '120' },
            { name: 'email', type: 'varchar', length: '160', isNullable: true, isUnique: true },
            { name: 'phone', type: 'varchar', length: '20', isNullable: true, isUnique: true },
            { name: 'password_hash', type: 'varchar', isNullable: true },
            { name: 'created_at', type: 'timestamp', default: 'now()' },
            { name: 'updated_at', type: 'timestamp', default: 'now()' },
          ],
        }),
        true,
      );
  
      // otp_codes
      await queryRunner.createTable(
        new Table({
          name: 'otp_codes',
          columns: [
            { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
            { name: 'userId', type: 'uuid' },
            { name: 'channel', type: 'enum', enum: ['email', 'sms'] },
            { name: 'code_hash', type: 'varchar' },
            { name: 'expires_at', type: 'timestamp' },
            { name: 'used_at', type: 'timestamp', isNullable: true },
            { name: 'created_at', type: 'timestamp', default: 'now()' },
          ],
        }),
        true,
      );
  
      await queryRunner.createIndex(
        'otp_codes',
        new TableIndex({ name: 'IDX_otp_user_expires', columnNames: ['userId', 'expires_at'] }),
      );
  
      await queryRunner.createForeignKey(
        'otp_codes',
        new TableForeignKey({
          columnNames: ['userId'],
          referencedColumnNames: ['id'],
          referencedTableName: 'users',
          onDelete: 'CASCADE',
        }),
      );
  
      // products
      await queryRunner.createTable(
        new Table({
          name: 'products',
          columns: [
            { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
            { name: 'name', type: 'varchar', length: '160' },
            { name: 'description', type: 'text', isNullable: true },
            { name: 'is_active', type: 'boolean', default: true },
            { name: 'created_at', type: 'timestamp', default: 'now()' },
            { name: 'updated_at', type: 'timestamp', default: 'now()' },
          ],
        }),
        true,
      );
  
      await queryRunner.createIndex(
        'products',
        new TableIndex({ name: 'IDX_products_is_active', columnNames: ['is_active'] }),
      );
  
      // product_variants
      await queryRunner.createTable(
        new Table({
          name: 'product_variants',
          columns: [
            { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
            { name: 'productId', type: 'uuid' },
            { name: 'label', type: 'varchar', length: '80' },
            { name: 'price', type: 'numeric', precision: 10, scale: 2 },
            { name: 'sku', type: 'varchar', length: '64', isNullable: true },
            { name: 'is_active', type: 'boolean', default: true },
            { name: 'created_at', type: 'timestamp', default: 'now()' },
            { name: 'updated_at', type: 'timestamp', default: 'now()' },
          ],
        }),
        true,
      );
  
      await queryRunner.createIndex(
        'product_variants',
        new TableIndex({ name: 'IDX_variants_product_active', columnNames: ['productId', 'is_active'] }),
      );
  
      await queryRunner.createForeignKey(
        'product_variants',
        new TableForeignKey({
          columnNames: ['productId'],
          referencedColumnNames: ['id'],
          referencedTableName: 'products',
          onDelete: 'CASCADE',
        }),
      );
  
      // carts
      await queryRunner.createTable(
        new Table({
          name: 'carts',
          columns: [
            { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
            { name: 'userId', type: 'uuid' },
            { name: 'status', type: 'enum', enum: ['active', 'abandoned', 'checked_out'], default: `'active'` },
            { name: 'total', type: 'numeric', precision: 10, scale: 2, default: 0 },
            { name: 'created_at', type: 'timestamp', default: 'now()' },
            { name: 'updated_at', type: 'timestamp', default: 'now()' },
          ],
        }),
        true,
      );
  
      await queryRunner.createIndex(
        'carts',
        new TableIndex({ name: 'IDX_carts_user_status', columnNames: ['userId', 'status'] }),
      );
  
      await queryRunner.createForeignKey(
        'carts',
        new TableForeignKey({
          columnNames: ['userId'],
          referencedColumnNames: ['id'],
          referencedTableName: 'users',
          onDelete: 'CASCADE',
        }),
      );
  
      // cart_items
      await queryRunner.createTable(
        new Table({
          name: 'cart_items',
          columns: [
            { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
            { name: 'cartId', type: 'uuid' },
            { name: 'productId', type: 'uuid' },
            { name: 'variantId', type: 'uuid' },
            { name: 'quantity', type: 'int' },
            { name: 'unit_price', type: 'numeric', precision: 10, scale: 2 },
            { name: 'line_total', type: 'numeric', precision: 10, scale: 2 },
          ],
        }),
        true,
      );
  
      await queryRunner.createUniqueConstraint(
        'cart_items',
        new TableUnique({ name: 'UQ_cart_product_variant', columnNames: ['cartId', 'productId', 'variantId'] }),
      );
  
      await queryRunner.createIndex(
        'cart_items',
        new TableIndex({ name: 'IDX_cart_items_cart', columnNames: ['cartId'] }),
      );
  
      await queryRunner.createForeignKeys('cart_items', [
        new TableForeignKey({
          columnNames: ['cartId'],
          referencedColumnNames: ['id'],
          referencedTableName: 'carts',
          onDelete: 'CASCADE',
        }),
        new TableForeignKey({
          columnNames: ['productId'],
          referencedColumnNames: ['id'],
          referencedTableName: 'products',
          onDelete: 'RESTRICT',
        }),
        new TableForeignKey({
          columnNames: ['variantId'],
          referencedColumnNames: ['id'],
          referencedTableName: 'product_variants',
          onDelete: 'RESTRICT',
        }),
      ]);
  
      // orders
      await queryRunner.createTable(
        new Table({
          name: 'orders',
          columns: [
            { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
            { name: 'order_id', type: 'varchar', length: '32', isUnique: true },
            { name: 'userId', type: 'uuid' },
            { name: 'total', type: 'numeric', precision: 10, scale: 2 },
            { name: 'payment_type', type: 'enum', enum: ['cash', 'card', 'wallet'] },
            { name: 'status', type: 'enum', enum: ['pending', 'paid', 'failed', 'cancelled'], default: `'pending'` },
            { name: 'created_at', type: 'timestamp', default: 'now()' },
            { name: 'updated_at', type: 'timestamp', default: 'now()' },
          ],
        }),
        true,
      );
  
      await queryRunner.createIndex(
        'orders',
        new TableIndex({ name: 'IDX_orders_user_created', columnNames: ['userId', 'created_at'] }),
      );
  
      await queryRunner.createForeignKey(
        'orders',
        new TableForeignKey({
          columnNames: ['userId'],
          referencedColumnNames: ['id'],
          referencedTableName: 'users',
          onDelete: 'RESTRICT',
        }),
      );
  
      // order_items
      await queryRunner.createTable(
        new Table({
          name: 'order_items',
          columns: [
            { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
            { name: 'orderId', type: 'uuid' },
            { name: 'productId', type: 'uuid' },
            { name: 'variantId', type: 'uuid' },
            { name: 'quantity', type: 'int' },
            { name: 'unit_price', type: 'numeric', precision: 10, scale: 2 },
            { name: 'line_total', type: 'numeric', precision: 10, scale: 2 },
          ],
        }),
        true,
      );
  
      await queryRunner.createIndex(
        'order_items',
        new TableIndex({ name: 'IDX_order_items_order', columnNames: ['orderId'] }),
      );
  
      await queryRunner.createForeignKeys('order_items', [
        new TableForeignKey({
          columnNames: ['orderId'],
          referencedColumnNames: ['id'],
          referencedTableName: 'orders',
          onDelete: 'CASCADE',
        }),
        new TableForeignKey({
          columnNames: ['productId'],
          referencedColumnNames: ['id'],
          referencedTableName: 'products',
          onDelete: 'RESTRICT',
        }),
        new TableForeignKey({
          columnNames: ['variantId'],
          referencedColumnNames: ['id'],
          referencedTableName: 'product_variants',
          onDelete: 'RESTRICT',
        }),
      ]);
    }
  
    public async down(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.dropTable('order_items', true);
      await queryRunner.dropTable('orders', true);
      await queryRunner.dropTable('cart_items', true);
      await queryRunner.dropTable('carts', true);
      await queryRunner.dropTable('product_variants', true);
      await queryRunner.dropTable('products', true);
      await queryRunner.dropTable('otp_codes', true);
      await queryRunner.dropTable('users', true);
    }
  }