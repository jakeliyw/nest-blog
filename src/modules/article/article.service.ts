import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm'
import { randomUUID } from 'crypto'
import { Repository, Like } from 'typeorm'
import { Article } from './article.entity'
import { TagService } from '../tag/tag.service'
import { UploadService } from '../upload/upload.service'

@Injectable()
export class ArticleService {
    constructor(
        @InjectRepository(Article) private readonly articleRepository: Repository<Article>,
        private readonly tagService: TagService,
        private readonly uploadService: UploadService,
    ) { }

    create(body): Promise<Article> {
        return this.articleRepository.save({
            ...body,
            publicId: body.publicId || randomUUID(),
        });
    }

    // 列表
    list(params) {
        let { current: page, pageSize: limit, blogTitle, tag } = params
        page = page || 1;
        limit = limit || 20;
        const whereCondition: any = {};

        if (blogTitle) {
            whereCondition.blogTitle = Like(`%${blogTitle}%`);
        }

        // 查询表格数据时，如果传了标签参数，就模糊查询包含该标签的文章
        if (tag) {
            whereCondition.tag = Like(`%${tag}%`);
        }
        return this.articleRepository.findAndCount({
            where: whereCondition,
            take: limit,
            skip: Number((page - 1) * limit),
            order: {
                id: 'DESC'
            }
        }).then(res => {
            const [arr, total] = res
            return Promise.resolve({ list: arr, total })
        })
    }

    // 更新文章
    async update(body): Promise<Article> {
        const id = body.id
        await this.articleRepository.update(id, body)
        return this.articleRepository.findOneBy({ id });
    }

    // 删除
    async delete(id): Promise<void> {
        const article = await this.articleRepository.findOneBy({ id })
        if (!article) return;

        const keys: string[] = []
        const coverKey = this.uploadService.extractKey(article.cover)
        if (coverKey) keys.push(coverKey)
        keys.push(...this.uploadService.extractKeysFromText(article.blogPost))

        await this.uploadService.removeObjectsByKeys(keys)
        await this.articleRepository.delete({ id })
    }

    // 获取列表
    async getList(params) {
        const data = await this.list(params)
        return {
            ...data,
            list: data.list.map(item => this.toPublicArticle(item)),
        }
    }

    // 获取详情
    async getDetail(publicId: string) {
        const res = await this.articleRepository.find({
            order: {
                id: 'DESC'
            }
        })

        const data = await this.articleRepository.findOneBy({ publicId })
        if (!data) return null

        // 排序后找到第一条 id 大于当前 id 的数据，即下一篇文章
        const firstGreater = res.sort((a, b) => a.id - b.id).find(item => item.id > data.id);

        // 排序后找到第一条 id 小于当前 id 的数据，即上一篇文章
        const firstLesser = res.sort((a, b) => b.id - a.id).find(item => item.id < data.id);

        const obj = {
            ...this.toPublicArticle(data),
            firstGreater: firstLesser ? firstLesser.publicId : null,
            next: firstGreater ? firstGreater.publicId : null,
        }
        return Promise.resolve(obj)
    }

    // 获取管理员界面详情数据
    async getAdminDetail(id: number) {
        const res = await this.articleRepository.findOneBy({ id })
        const data = await this.tagService.getTags()

        const searchLabels = res.tag.split(',');

        const matchedItems = data.filter(item => searchLabels.includes(item.label));
        const ids = matchedItems.map(item => item.id);
        return {
            ...res,
            tag: ids
        }
    }

    private toPublicArticle(article: Article) {
        const { id, ...publicArticle } = article
        return publicArticle
    }
}
