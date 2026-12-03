import { BadRequestException, Injectable } from '@nestjs/common';
import { ProductDocument, ProductRepository } from '../../DB';
import { CloudinaryService, UserDocument } from '../../Common';
import { Types } from 'mongoose';

@Injectable()
export class ProductService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async createProduct(
    body: Partial<ProductDocument>,
    user: Partial<UserDocument>,
    files: Express.Multer.File[],
  ) {
    const { title, categoryId, brandId, description, price, stock } = body;
    if (!title || !title.trim()) {
      throw new BadRequestException('Product title is required');
    }
    const existingProduct = await this.productRepository.findOne({
      title: title.trim().toLowerCase(),
    });

    if (existingProduct) {
      throw new Error('Product with this name already exists');
    }
    console.log('Product IDs:', { categoryId, brandId });
    console.log('Files received:', files);
    const categoryObjectId = new Types.ObjectId(String(categoryId));
    const brandObjectId = new Types.ObjectId(String(brandId));
    const images = await this.cloudinaryService.uploadFiles({
      files: files.map((file) => file.path),
      path: 'products',
    });

    const product = await this.productRepository.create({
      title,
      categoryId: categoryObjectId,
      brandId: brandObjectId,
      description,
      price,
      stock,
      createdBy: user._id,
      images,
    });

    return {
      message: 'Product created successfully',
      product,
    };
  }

  async getAllProducts() {
    const products = await this.productRepository.findAll({});
    return { products };
  }
}
