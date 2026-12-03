import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import slugify from 'slugify';
import {
  BrandRepository,
  CategoryDocument,
  CateGoryRepository,
} from '../../DB';
import { CloudinaryService, UserDocument } from '../../Common';

@Injectable()
export class CategoryService {
  constructor(
    private readonly categoryRepository: CateGoryRepository,
    private readonly cloudinaryService: CloudinaryService,
    private readonly brandRepository: BrandRepository,
  ) {}

  async addCategory(
    name: string,
    user: Partial<UserDocument>,
    brands: Types.ObjectId[],
    file?: Express.Multer.File,
  ) {
    const existingCategory = await this.categoryRepository.findOne({
      name: name.trim().toLowerCase(),
    });

    if (existingCategory) {
      throw new BadRequestException('Category already exists');
    }
    const brandsArray = Array.isArray(brands) ? brands : brands ? [brands] : [];
    if (brands && brands.length) {
      const isExistBrand = await this.brandRepository.findAll({
        _id: {
          $in: brands,
        } as unknown as Types.ObjectId,
      });
      if (isExistBrand.length !== brandsArray.length) {
        throw new BadRequestException('One or more brands do not exist');
      }
    }

    const data: Partial<CategoryDocument> = {
      name,
      createdBy: user._id,
      brands: brands,
    };

    if (file) {
      const { secure_url, public_id } = await this.cloudinaryService.uploadFile(
        {
          file: file.path,
          path: 'categories',
        },
      );

      data.image = { secure_url, public_id };
    }

    const category = await this.categoryRepository.create(data);

    return { message: 'Category created successfully', category };
  }

  async updateCategory(
    body: Partial<CategoryDocument>,
    user: Partial<UserDocument>,
    categoryId: string,
    file?: Express.Multer.File,
  ) {
    const _id = new Types.ObjectId(categoryId);

    const category = await this.categoryRepository.findOne({ _id });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const updateData: Partial<CategoryDocument> = {
      updatedBy: user._id,
    };

    if (body.name !== undefined) {
      const name = body.name.trim().toLowerCase();

      updateData.name = name;
      updateData.slug = slugify(name, { replacement: '_' });
    }

    if (file) {
      const { secure_url, public_id } = await this.cloudinaryService.uploadFile(
        {
          file: file.path,
          path: 'categories',
        },
      );

      updateData.image = { secure_url, public_id };
    }

    const updatedCategory = await this.categoryRepository.updateOne(
      { _id },
      { $set: updateData },
    );

    if (file && category.image?.public_id) {
      await this.cloudinaryService.deleteFile(category.image.public_id);
    }

    return {
      message: 'Category updated successfully',
      updatedCategory,
    };
  }

  async getOneCategory(categoryId: string) {
    const category = await this.categoryRepository.findOne(
      {
        _id: new Types.ObjectId(categoryId),
      },
      {
        populate: [
          {
            path: 'brands',
            select: 'name slug logo',
          },
        ],
      },
    );

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return { category };
  }

  async getAllCategories() {
    const categories = await this.categoryRepository.findAllWithBrands(
      {},
      {},
      {
        populate: [
          {
            path: 'brands',
            select: 'name slug logo',
          },
        ],
      },
    );

    return { categories };
  }

  async searchBySlug(slug: string) {
    const search = slug.trim().toLowerCase().replace(/\s+/g, '_');
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const categories = await this.categoryRepository.findAllWithBrands(
      {
        slug: {
          $regex: escapedSearch,
          $options: 'i',
        } as unknown as string,
      },
      {},
      {
        populate: [
          {
            path: 'brands',
            select: 'name slug logo',
          },
        ],
      },
    );

    return { categories };
  }

  async deleteOneCategory(categoryId: string) {
    const _id = new Types.ObjectId(categoryId);

    const category = await this.categoryRepository.findOne({ _id });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (category.image?.public_id) {
      await this.cloudinaryService.deleteFile(category.image.public_id);
    }

    await this.categoryRepository.findOneAndDelete({ _id });

    return { message: 'Category deleted successfully' };
  }
}
