import z from 'zod';
import { generalFields } from '../../Common';

export const category = z.strictObject({
  name: generalFields.name,
  slug: generalFields.slug,
  image: {
    secure_url: generalFields.image.secure_url.optional(),
    public_id: generalFields.image.secure_url.optional(),
  },
});
