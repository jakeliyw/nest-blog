import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserTokenVersion1780540800000 implements MigrationInterface {
  name = 'AddUserTokenVersion1780540800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE `user` ADD `tokenVersion` int NOT NULL DEFAULT 0',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE `user` DROP COLUMN `tokenVersion`');
  }
}
