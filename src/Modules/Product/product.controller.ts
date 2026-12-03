import {
  Body,
  Controller,
  Get,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { Auth, AuthUser, UserDocument, UserRole } from '../../Common';
import { ProductDocument } from '../../DB';
import { cloudFileUpload, fileValidation, StorageEnum } from '../../Utils';
import { FilesInterceptor } from '@nestjs/platform-express';

const productUploadOptions = cloudFileUpload({
  storageApproach: StorageEnum.disk,
  validation: fileValidation,
  maxFileSizeMB: 2,
});

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @Auth([UserRole.admin, UserRole.superAdmin])
  @UseInterceptors(FilesInterceptor('images', 5, productUploadOptions))
  async createProduct(
    @Body() body: Partial<ProductDocument>,
    @AuthUser() user: Partial<UserDocument>,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.productService.createProduct(body, user, files);
  }

  @Get()
  async getAllProducts() {
    return this.productService.getAllProducts();
  }
}
