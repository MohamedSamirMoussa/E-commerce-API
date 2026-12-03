import { BadGatewayException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { cloud } from '../../Utils';
import { UploadApiResponse } from 'cloudinary';
import { basename } from 'node:path';
import { readFile } from 'node:fs/promises';
@Injectable()
export class CloudinaryService {
  constructor(private readonly config: ConfigService) {}

  async uploadFile({
    file,
    path = 'general',
  }: {
    file: string;
    path?: string;
  }) {
    return cloud().uploader.upload(file, {
      folder: `${process.env.APP_NAME ?? 'e-commerce'}/product/${path}`,
      resource_type: 'image',
    });
  }

  async uploadFiles({ files, path }: { files: string[]; path: string }) {
    let result = [];
    for (const file of files) {
      const { secure_url, public_id } = await this.uploadFile({ file, path });
      result.push({
        secure_url,
        public_id,
      });
    }

    return result;
  }

  async deleteFile(publicId: string) {
    const result = await cloud().uploader.destroy(publicId);

    return result;
  }
}
