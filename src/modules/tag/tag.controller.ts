import { Controller, Get, Post, Put, Body, Param, ParseIntPipe, Delete } from '@nestjs/common';
import { TagService } from './tag.service';
import { wrapperResponse } from '../../utils/index'
import { Public } from '../auth/public.decorator'

@Controller('tag')
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @Get()
  async getTags() {
    return wrapperResponse(this.tagService.getTags(), '获取标签成功');
  }

  @Get('list')
  @Public() // 该路由是公开的，谁都可以访问
  async getPublicTag() {
    return wrapperResponse(this.tagService.getTags(), '获取标签成功');
  }

  @Post()
  async createTag(@Body() tag) {
    return wrapperResponse(this.tagService.createTag(tag), '创建标签成功');
  }

  @Put('update')
  async updateTag(@Body() tag) {
    return wrapperResponse(this.tagService.updateTag(tag), '更新标签成功');
  }
  @Delete('/:id')
  async deleteTag(@Param('id', ParseIntPipe) id: number) {
    return wrapperResponse(this.tagService.deleteTag(id), '删除标签成功');
  }

  @Get('/:id')
  async getTagDetail(@Param('id', ParseIntPipe) id: number) {
    return wrapperResponse(this.tagService.getTagDetail(id), '获取标签详情成功');
  }
}
