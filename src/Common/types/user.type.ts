import { HydratedDocument } from 'mongoose';
import { User } from '../../DB';

export type UserDocument = HydratedDocument<User>;
