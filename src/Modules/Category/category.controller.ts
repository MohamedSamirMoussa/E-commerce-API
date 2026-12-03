import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CategoryService } from './category.service';
import { CategoryDocument } from '../../DB';
import { Auth, AuthUser, UserDocument, UserRole } from '../../Common';
import { cloudFileUpload, fileValidation, StorageEnum } from '../../Utils';
import { Types } from 'mongoose';

const categoryUploadOptions = cloudFileUpload({
  storageApproach: StorageEnum.disk,
  validation: fileValidation,
  maxFileSizeMB: 2,
});

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @Auth([UserRole.admin, UserRole.superAdmin])
  @UseInterceptors(FileInterceptor('image', categoryUploadOptions))
  addCategory(
    @Body('name') name: string,
    @Body('brands') brands: Types.ObjectId[],
    @AuthUser() user: Partial<UserDocument>,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.categoryService.addCategory(name, user, brands, file);
  }

  @Patch(':categoryId')
  @Auth([UserRole.admin, UserRole.superAdmin])
  @UseInterceptors(FileInterceptor('image', categoryUploadOptions))
  updateCategory(
    @Body() body: Partial<CategoryDocument>,
    @AuthUser() user: Partial<UserDocument>,
    @Param('categoryId') categoryId: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.categoryService.updateCategory(body, user, categoryId, file);
  }

  @Get()
  searchBySlug(@Query('slug') slug: string) {
    return this.categoryService.searchBySlug(slug);
  }

  @Get()
  getAllCategories() {
    return this.categoryService.getAllCategories();
  }

  @Get(':categoryId')
  getOneCategory(@Param('categoryId') categoryId: string) {
    return this.categoryService.getOneCategory(categoryId);
  }

  @Delete(':categoryId')
  @Auth([UserRole.admin, UserRole.superAdmin])
  deleteOneCategory(@Param('categoryId') categoryId: string) {
    return this.categoryService.deleteOneCategory(categoryId);
  }
}
