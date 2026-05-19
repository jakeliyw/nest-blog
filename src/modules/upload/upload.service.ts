import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { Client } from 'minio';
import { randomUUID } from 'crypto';
import { success, error } from '../../utils/index';

@Injectable()
export class UploadService {
  private minioClient: Client;
  private readonly bucketName = process.env.MINIO_BUCKET || 'blog-images';
  private readonly publicBaseUrl = process.env.MINIO_PUBLIC_BASE_URL || '';

  constructor() {
    const endPoint = process.env.MINIO_ENDPOINT || 'localhost';
    const useSSL = process.env.MINIO_USE_SSL === 'true';
    const rawPort = process.env.MINIO_PORT;
    const port = rawPort ? Number(rawPort) : useSSL ? 443 : 80;
    const accessKey = process.env.MINIO_ACCESS_KEY || 'minioadmin';
    const secretKey = process.env.MINIO_SECRET_KEY || 'minioadmin';

    this.minioClient = new Client({
      endPoint,
      port,
      useSSL,
      accessKey,
      secretKey,
    });
  }

  // 生成预签名上传 URL
  async generatePresignedUrl(fileName: string) {
    if (!fileName || !fileName.trim()) {
      throw new BadRequestException('fileName is required');
    }

    const key = `${randomUUID()}-${fileName.trim()}`;

    try {
      const uploadUrl = await this.minioClient.presignedPutObject(this.bucketName, key, 60 * 5);

      return {
        uploadUrl,
        key,
        url: this.buildPublicUrl(key),
      };
    } catch (e: any) {
      throw new InternalServerErrorException(
        `Failed to generate pre-signed URL. Please check MINIO config and bucket (${this.bucketName}). ${e?.message || ''}`,
      );
    }
  }

  // 确认上传成功
  async confirmUpload(key: string) {
    const fileStat = await this.minioClient.statObject(this.bucketName, key);

    if (fileStat) {
      return success({}, '上传成功');
    }

    return error('上传失败');
  }

  extractKey(value?: string | null): string | null {
    if (!value) return null;
    const input = value.trim();
    if (!input) return null;

    if (input.startsWith('http://') || input.startsWith('https://')) {
      const marker = `/${this.bucketName}/`;
      const idx = input.indexOf(marker);
      if (idx === -1) return null;
      const rawKey = input.slice(idx + marker.length);
      const key = rawKey.split('?')[0].split('#')[0];
      return key || null;
    }

    return input;
  }

  extractKeysFromText(text?: string | null): string[] {
    if (!text) return [];
    const regex = new RegExp(`https?://[^\\s"'\\)]+/${this.bucketName}/[^\\s"'\\)#?]+`, 'g');
    const matches = text.match(regex) || [];
    return matches.map((url) => this.extractKey(url)).filter((key): key is string => Boolean(key));
  }

  async removeObjectsByKeys(keys: string[]) {
    const unique = Array.from(new Set(keys.filter(Boolean)));
    if (unique.length === 0) return;
    await this.minioClient.removeObjects(this.bucketName, unique);
  }

  private buildPublicUrl(key: string): string {
    if (this.publicBaseUrl) {
      return `${this.publicBaseUrl.replace(/\/$/, '')}/${this.bucketName}/${key}`;
    }

    const protocol = process.env.MINIO_USE_SSL === 'true' ? 'https' : 'http';
    const host = process.env.MINIO_ENDPOINT || 'localhost';
    const rawPort = process.env.MINIO_PORT;
    const portPart = rawPort ? `:${rawPort}` : '';
    return `${protocol}://${host}${portPart}/${this.bucketName}/${key}`;
  }
}
