import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';

export enum StorageEnum {
  memory = 'memory',
  disk = 'disk',
}

export const fileValidation = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const cloudFileUpload = ({
  storageApproach = StorageEnum.memory,
  validation = fileValidation,
  maxFileSizeMB = 2,
}: {
  storageApproach?: StorageEnum;
  validation?: string[];
  maxFileSizeMB?: number;
} = {}): MulterOptions => {
  const storage =
    storageApproach === StorageEnum.memory
      ? multer.memoryStorage()
      : multer.diskStorage({
          destination: os.tmpdir(),

          filename: (_req, file, cb) => {
            const extension = path.extname(file.originalname).toLowerCase();

            cb(null, `${randomUUID()}${extension}`);
          },
        });

  return {
    storage,

    fileFilter: (_req, file, cb) => {
      if (!validation.includes(file.mimetype)) {
        cb(
          new BadRequestException(
            'Only JPEG, PNG, WEBP and GIF images are allowed',
          ),
          false,
        );
        return;
      }

      cb(null, true);
    },

    limits: {
      fileSize: maxFileSizeMB * 1024 * 1024,
    },
  };
};
