import { Module } from '@nestjs/common';
import { ArticleService } from './article.service';
import { ArticleController } from './article.controller';
import { Article } from './article.entity' 
import { TypeOrmModule } from '@nestjs/typeorm'
import { TagModule } from '../tag/tag.module'
import { UploadModule } from '../upload/upload.module'

@Module({
  imports: [ TypeOrmModule.forFeature([Article]), TagModule, UploadModule ],
  controllers: [ArticleController],
  providers: [ArticleService],
})
export class ArticleModule {}
