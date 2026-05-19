import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm'
import { IsISO8601  } from 'class-validator'
import { Transform } from 'class-transformer'

@Entity('article')
export class Article {
    @PrimaryGeneratedColumn()
    id: number;

    @Index({ unique: true })
    @Column({ type: 'varchar', length: 36 })
    publicId: string;

    @Column()
    blogTitle: string

    @Column()
    cover: string


    @Column('text')
    blogPost: string

    @Column({ type: 'date', nullable: true })
    @IsISO8601({ strict: true }, { message: 'createTime must be in YYYY-MM-DD format' })
    @Transform(({ value }) => (value ? new Date(value) : null))
    createTime: Date; // 改为 Date 类型

    @Column({ type: 'date', nullable: true })
    @IsISO8601({ strict: true }, { message: 'updateTime must be in YYYY-MM-DD format' })
    @Transform(({ value }) => (value ? new Date(value) : null))
    updateTime: Date; // 改为 Date 类型

    @Column({ type: 'varchar', length: 255, nullable: true })
    tag: string
}
