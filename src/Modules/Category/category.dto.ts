import z from 'zod';
import * as validators from './category.validation';

export type AddCategoryDto = z.infer<typeof validators.category>;
