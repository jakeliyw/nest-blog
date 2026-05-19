import { MigrationInterface, QueryRunner } from "typeorm";

export class AddArticlePublicId1773907200000 implements MigrationInterface {
    name = 'AddArticlePublicId1773907200000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`article\` ADD \`publicId\` varchar(36) NULL`);
        await queryRunner.query(`UPDATE \`article\` SET \`publicId\` = UUID() WHERE \`publicId\` IS NULL`);
        await queryRunner.query(`ALTER TABLE \`article\` MODIFY \`publicId\` varchar(36) NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`article\` ADD UNIQUE INDEX \`IDX_article_public_id\` (\`publicId\`)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`article\` DROP INDEX \`IDX_article_public_id\``);
        await queryRunner.query(`ALTER TABLE \`article\` DROP COLUMN \`publicId\``);
    }
}
