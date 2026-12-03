import { JwtPayload } from 'jsonwebtoken';
import { UserDocument } from './user.type';

declare module 'express-serve-static-core' {
  interface Request {
    user?: UserDocument;
    decode?: JwtPayload;
  }
}
