import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import slugify from 'slugify';
@Schema({ timestamps: true })
export class Brand {
  @Prop({
    type: String,
    index: {
      name: 'idx_name_unique',
    },
    unique: true,
    trim: true,
    required: true,
  })
  name: string;

  @Prop({
    type: String,
    index: {
      name: 'idx_slug',
    },
    lowercase: true,
    toLowerCase: true,
  })
  slug: string;

  @Prop({
    type: {
      public_id: String,
      secure_url: String,
    },
  })
  logo: {
    public_id: string;
    secure_url: string;
  };

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  updatedBy?: Types.ObjectId;
}

const brandSchema = SchemaFactory.createForClass(Brand);

export const BrandModel = MongooseModule.forFeatureAsync([
  {
    name: Brand.name,
    useFactory: () => {
      const schema = brandSchema;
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

export type BrandDocument = HydratedDocument<Brand>;
