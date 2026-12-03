import { Injectable } from '@nestjs/common';
import { UserRepository } from '../../DB';
import { Types } from 'mongoose';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

    async getAllUsers() {
      return await this.userRepository.findAll();
    }

  async getSingleUser(id: string) {    
    const user = await this.userRepository.findOne({
      _id: id as unknown as Types.ObjectId,
    });

    return {
      user,
    };
  }
}
