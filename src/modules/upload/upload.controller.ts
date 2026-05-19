import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  // 预签名上传
  @Post('pre-sign')
  async getPresignedUrl(@Body() body: any) {
    const data = this.normalizeBody(body);
    if (!data?.fileName) {
      throw new BadRequestException('fileName is required');
    }
    return this.uploadService.generatePresignedUrl(data.fileName);
  }

  // 确认上传成功
  @Post('confirm')
  async confirmUpload(@Body() body: { key: string }) {
    return this.uploadService.confirmUpload(body.key);
  }

  private normalizeBody(body: any): { fileName?: string } {
    if (!body) return {};

    if (typeof body.fileName === 'string') {
      return body;
    }

    if (typeof body.body === 'string') {
      try {
        return JSON.parse(body.body);
      } catch {
        throw new BadRequestException('Invalid body JSON format');
      }
    }

    return {};
  }
}
