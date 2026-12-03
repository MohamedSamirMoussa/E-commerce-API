import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import slugify from 'slugify';
@Schema({ timestamps: true })
export class Category {
  @Prop({
    type: String,
    unique: true,
    trim: true,
    lowercase: true,
    required: true,
    index: {
      name: 'idx_name_cat_unique',
    },
  })
  name: string;

  @Prop({
    type: String,
    index: {
      name: 'idx_slug_cat',
    },
    lowercase: true,
    trim: true,
  })
  slug: string;

  @Prop({
    type: {
      public_id: String,
      secure_url: String,
    },
  })
  image?: {
    secure_url: string;
    public_id: string;
  };

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  updatedBy?: Types.ObjectId;

  @Prop({
    type: [{ type: Types.ObjectId, ref: 'Brand' }],
  })
  brands: Types.ObjectId[];
}

const categorySchema = SchemaFactory.createForClass(Category);

export const CategoryModel = MongooseModule.forFeatureAsync([
  {
    name: Category.name,
    useFactory: () => {
      const schema = categorySchema;
      schema.pre('save', function () {
        this.slug = slugify(this.name, {
          replacement: '_',
          lower: true,
          trim: true,
        });
      });

      return schema;
    },
  },
]);

export type CategoryDocument = HydratedDocument<Category>;
