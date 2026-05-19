import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './create-user-dto';
import { User } from './user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  create(createUserDto: CreateUserDto): Promise<User> {
    return this.userRepository.save(createUserDto);
  }

  findByUsername(username: string): Promise<User> {
    return this.userRepository.findOneBy({ username });
  }

  findById(id: number): Promise<User> {
    return this.userRepository.findOneBy({ id });
  }

  async updateById(id: number, patch: Partial<User>) {
    await this.userRepository.update({ id }, patch);
  }

  async incrementTokenVersion(id: number) {
    await this.userRepository.increment({ id }, 'tokenVersion', 1);
  }
}
