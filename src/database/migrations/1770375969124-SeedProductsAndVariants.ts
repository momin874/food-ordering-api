import { MigrationInterface, QueryRunner } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

export class SeedProductsAndVariants1779999999999 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const productIds = {
      wings: uuidv4(),
      burger: uuidv4(),
      pizza: uuidv4(),
      pasta: uuidv4(),
      salad: uuidv4(),
    };

    await queryRunner.query(
      `
      INSERT INTO products (id, name, description, is_active, created_at, updated_at)
      VALUES
        ($1, 'Chicken Wings', 'Crispy wings', true, NOW(), NOW()),
        ($2, 'Burger', 'Beef burger', true, NOW(), NOW()),
        ($3, 'Pizza', 'Cheese pizza', true, NOW(), NOW()),
        ($4, 'Pasta', 'Creamy pasta', true, NOW(), NOW()),
        ($5, 'Salad', 'Fresh salad', true, NOW(), NOW())
      `,
      [productIds.wings, productIds.burger, productIds.pizza, productIds.pasta, productIds.salad]
    );

    const variants = [
      [uuidv4(), productIds.wings, '8pc', '8.99'],
      [uuidv4(), productIds.wings, '16pc', '15.99'],
      [uuidv4(), productIds.burger, 'Single', '6.99'],
      [uuidv4(), productIds.burger, 'Double', '8.99'],
      [uuidv4(), productIds.pizza, 'Small', '9.99'],
      [uuidv4(), productIds.pizza, 'Large', '14.99'],
    ];

    for (const [id, productId, label, price] of variants) {
      await queryRunner.query(
        `
        INSERT INTO product_variants (id, "productId", label, price, is_active, created_at, updated_at)
        VALUES ($1, $2, $3, $4, true, NOW(), NOW())
        `,
        [id, productId, label, price]
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        DELETE FROM product_variants
        WHERE "productId" IN (
          SELECT id FROM products
          WHERE name IN ('Chicken Wings', 'Burger', 'Pizza')
        );
      `);
    await queryRunner.query(`
        DELETE FROM products
        WHERE name IN ('Chicken Wings', 'Burger', 'Pizza', 'Pasta', 'Salad');
    `);
    
}
}