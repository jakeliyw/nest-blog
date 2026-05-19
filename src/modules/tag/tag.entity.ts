import { Entity, PrimaryGeneratedColumn, Column, Unique } from 'typeorm'

@Entity('tag')
export class Tag {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    @Unique(['label'])
    label: string;
}
