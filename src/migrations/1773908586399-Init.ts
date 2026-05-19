import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1773908586399 implements MigrationInterface {
    name = 'Init1773908586399'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_article_public_id\` ON \`article\``);
        await queryRunner.query(`ALTER TABLE \`article\` ADD UNIQUE INDEX \`IDX_064cd5eec4a2ec6eff5df03390\` (\`publicId\`)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`article\` DROP INDEX \`IDX_064cd5eec4a2ec6eff5df03390\``);
        await queryRunner.query(`CREATE UNIQUE INDEX \`IDX_article_public_id\` ON \`article\` (\`publicId\`)`);
    }

}
