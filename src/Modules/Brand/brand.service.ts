import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BrandDocument, BrandRepository } from '../../DB';
import { CloudinaryService, UserDocument, UserRole } from '../../Common';
import slugify from 'slugify';
import { Types } from 'mongoose';
import { UploadApiResponse } from 'cloudinary';
@Injectable()
export class BrandService {
  constructor(
    private readonly brandRepository: BrandRepository,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async addBrand(
    body: Partial<BrandDocument>,
    user: Partial<UserDocument>,
    file?: Express.Multer.File,
  ) {
    let uploadedImage: UploadApiResponse | undefined;
    const { name } = body;

    const isNameExist = await this.brandRepository.findOne({
      name: name?.toLocaleLowerCase(),
    });

    if (isNameExist) throw new BadRequestException('Brand is already exist');

    if (file) {
      if (!file.path) {
        throw new BadRequestException('Disk storage is required');
      }

      uploadedImage = await this.cloudinaryService.uploadFile({
        file: file.path,
        path: 'brands',
      });
    }

    const brand = await this.brandRepository.create({
      name: name?.toLocaleLowerCase(),
      createdBy: user._id,
      logo: {
        secure_url: uploadedImage?.secure_url as string,
        public_id: uploadedImage?.public_id as string,
      },
    });

    return { brand };
  }

  async updateBrand(
    body: Partial<BrandDocument>,
    user: Partial<UserDocument>,
    brandId: string,
    file?: Express.Multer.File,
  ) {
    const brand = await this.brandRepository.findOne({
      _id: brandId as unknown as Types.ObjectId,
    });

    if (!brand) throw new NotFoundException('Brand not found');

    let updateData: Partial<BrandDocument> = {
      updatedBy: user._id,
    };

    if (body.name !== undefined) {
      const name = body.name.trim().toLocaleLowerCase();
      updateData.name = name;
      updateData.slug = slugify(name, { replacement: '_' });
    }

    if (file) {
      const { secure_url, public_id } = await this.cloudinaryService.uploadFile(
        {
          file: file.path,
          path: 'brands',
        },
      );

      updateData.logo = { secure_url, public_id };
    }

    console.log({ updateData });

    const updatedBrand = await this.brandRepository.updateOne(
      { _id: brandId as unknown as Types.ObjectId },
      {
        $set: {
          name: updateData?.name,
          slug: updateData?.slug,
          logo: updateData?.logo,
        },
      },
    );

    if (file && brand?.logo?.public_id) {
      await this.cloudinaryService.deleteFile(brand?.logo?.public_id);
    }
    return { message: 'updated successfully', updatedBrand };
  }

  async getOneBrand(brandId: string) {
    const brand = await this.brandRepository.findOne({
      _id: brandId as unknown as Types.ObjectId,
    });

    if (!brand) throw new BadRequestException('Brand not found');

    return { brand };
  }

  async searchBySlug(slug: string) {
    const search = slug.trim().toLocaleLowerCase().replace(/\s+/g, '_');
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const brands = await this.brandRepository.findAll({
      slug: {
        $regex: escapedSearch,
        $options: 'i',
      } as unknown as string,
    });

    if (!brands || []) throw new BadRequestException('No brands found');

    return { brands };
  }

  async deleteOneBrand(brandId: Types.ObjectId) {
    const brand = await this.brandRepository.findOne({ _id: brandId });
    if (!brand) throw new NotFoundException('Brand not found');

    if (brand?.logo?.public_id) {
      await this.cloudinaryService.deleteFile(brand?.logo?.public_id);
    }

    await this.brandRepository.findOneAndDelete({
      _id: brandId,
    });

    return {
      message: 'Brand Deleted Successfully',
    };
  }

  async getAllBrands() {
    return await this.brandRepository.findAll({});
  }
}
