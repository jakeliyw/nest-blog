import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tag } from '../tag/tag.entity';

@Injectable()
export class TagService {
    constructor(
        // 操作tag 数据库
        @InjectRepository(Tag)
        private tagRepository: Repository<Tag>,
    ) {}

    // 获取所有标签
    async getTags() {
        return this.tagRepository.find();
    }

    // 创建标签
    async createTag(tag: Tag) {
        return this.tagRepository.save(tag);
    }

    // 更新 标签
    async updateTag(body: Tag) {
        const { id } = body
        await this.tagRepository.update(id, body);
        return this.tagRepository.findOneBy({ id });
    }

    // 删除标签
    async deleteTag(id) { 
        return this.tagRepository.delete(id);
    }

    // 获取标签详情
    async getTagDetail(id: number) {
        return this.tagRepository.findOneBy({ id });
    }
}
