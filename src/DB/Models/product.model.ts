import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import slugify from 'slugify';

@Schema({ timestamps: true })
export class Product {
  @Prop({
    type: String,
    unique: true,
    trim: true,
    lowercase: true,
    required: true,
    index: {
      name: 'idx_name_product_unique',
    },
  })
  title: string;

  @Prop({
    type: String,
    index: {
      name: 'idx_slug_product',
    },
    lowercase: true,
    trim: true,
    required: true,
  })
  slug: string;

  @Prop({
    type: String,
    lowercase: true,
    trim: true,
    required: true,
  })
  description: string;

  @Prop({
    type: Number,
    required: true,
  })
  price: number;

  @Prop({
    type: Number,
    required: true,
  })
  stock: number;

  @Prop({
    type: [
      {
        secure_url: String,
        public_id: String,
        _id: false,
      },
    ],
    default: [],
  })
  images: {
    secure_url: string;
    public_id: string;
  }[];

  @Prop({
    type: [{ type: Types.ObjectId, ref: 'Category' }],
  })
  categoryId: Types.ObjectId;

  @Prop({
    type: [{ type: Types.ObjectId, ref: 'Brand' }],
  })
  brandId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  updatedBy?: Types.ObjectId;
}

const productSchema = SchemaFactory.createForClass(Product);

export const ProductModel = MongooseModule.forFeatureAsync([
  {
    name: Product.name,
    useFactory: () => {
      const schema = productSchema;
      schema.pre('validate', function () {
        this.slug = slugify(this.title, {
          replacement: '_',
          lower: true,
          trim: true,
        });
      });

      return schema;
    },
  },
]);

export type ProductDocument = HydratedDocument<Product>;
