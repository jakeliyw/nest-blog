import { Controller, Post, Get, Body, Put, Delete, ParseIntPipe, Param, Query, UseFilters } from '@nestjs/common';
import { ArticleService } from './article.service';
import { wrapperResponse } from '../../utils/index'
import { HttpExceptionFilter } from 'src/exception/http-exception.filter';
import { Public } from '../auth/public.decorator'

@Controller('article')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Post()
  createArticle(@Body() body) {
    return wrapperResponse(this.articleService.create(body), '新建博客成功')
  }

  @Get()
  getArticle(@Query() query) {
    return wrapperResponse(this.articleService.list(query), '获取博客列表成功')
  }

  @Put()
  editArticle(@Body() body) {
    return wrapperResponse(this.articleService.update(body), '修改博客成功')
  }

  @Delete('/:id')
  deleteArticle(@Param('id', ParseIntPipe) id: number) {
    return wrapperResponse(this.articleService.delete(id), '删除博客成功')
  }

  @Public() // 该路由是公开的，谁都可以访问
  @Get('/list')
  @UseFilters(new HttpExceptionFilter())
  getList(@Query() query) {
    return wrapperResponse(this.articleService.getList(query), '获取数据成功')
  }

  @Public() // 该路由是公开的，谁都可以访问
  @Get('/:publicId')
  @UseFilters(new HttpExceptionFilter())
  getDetail(@Param('publicId') publicId: string) {
    return wrapperResponse(this.articleService.getDetail(publicId), '获取数据成功')
  }

  @Get('/detail/:id')
  @UseFilters(new HttpExceptionFilter())
  getAdminDetail(@Param('id', ParseIntPipe) id: number) {
    return wrapperResponse(this.articleService.getAdminDetail(id), '获取数据成功')
  }
}
