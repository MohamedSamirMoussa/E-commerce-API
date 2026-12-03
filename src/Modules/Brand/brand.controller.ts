import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
  Delete,
} from '@nestjs/common';
import { BrandService } from './brand.service';
import { Auth, AuthUser, UserDocument, UserRole } from '../../Common';
import { BrandDocument } from '../../DB';
import { Types } from 'mongoose';
import { FileInterceptor } from '@nestjs/platform-express';
import { cloudFileUpload, fileValidation, StorageEnum } from '../../Utils';

@Controller('brand')
export class BrandController {
  constructor(private readonly brandServices: BrandService) {}

  @Post('')
  @Auth([UserRole.admin, UserRole.superAdmin])
  @UseInterceptors(
    FileInterceptor(
      'image',
      cloudFileUpload({
        storageApproach: StorageEnum.disk,
        validation: fileValidation,
        maxFileSizeMB: 2,
      }),
    ),
  )
  async addBrand(
    @Body() body: Partial<BrandDocument>,
    @AuthUser() user: Partial<UserDocument>,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return await this.brandServices.addBrand(body, user, file);
  }

  @Patch(':brandId')
  @Auth([UserRole.admin, UserRole.superAdmin])
  @UseInterceptors(
    FileInterceptor(
      'image',
      cloudFileUpload({
        storageApproach: StorageEnum.disk,
        validation: fileValidation,
        maxFileSizeMB: 2,
      }),
    ),
  )
  async updateBrand(
    @Body() body: Partial<BrandDocument>,
    @AuthUser() user: Partial<UserDocument>,
    @Param('brandId') brandId: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.brandServices.updateBrand(body, user, brandId, file);
  }

  @Get('search')
  async searchBySlug(@Query('slug') slug: string) {
    return this.brandServices.searchBySlug(slug);
  }

  @Get(':brandId')
  async getOneBrand(@Param('brandId') brandId: string) {
    return this.brandServices.getOneBrand(brandId);
  }

  @Get('')
  async getAllBrands() {
    return this.brandServices.getAllBrands();
  }

  @Delete(':brandId')
  @Auth([UserRole.admin, UserRole.superAdmin])
  @UseInterceptors(
    FileInterceptor(
      'image',
      cloudFileUpload({
        storageApproach: StorageEnum.disk,
        validation: fileValidation,
        maxFileSizeMB: 2,
      }),
    ),
  )
  async deleteOneBrand(@Param('brandId') brandId: Types.ObjectId) {
    return this.brandServices.deleteOneBrand(brandId);
  }
}
