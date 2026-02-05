import {
    ConflictException,
    Injectable,
    NotFoundException,
  } from '@nestjs/common';
  import { InjectRepository } from '@nestjs/typeorm';
  import { Repository } from 'typeorm';
  import * as bcrypt from 'bcrypt';
  
  import { User } from './entities/user.entity';
  import { CreateUserDto } from './dto/create-user.dto';
  import { UpdateUserDto } from './dto/update-user.dto';
  import { RemoveUserDto } from './dto/remove-user.dto';
  
  @Injectable()
  export class UsersService {
    constructor(@InjectRepository(User) private readonly repo: Repository<User>) {}
  
    async create(dto: CreateUserDto) {
      const exists = await this.repo.findOne({
        where: [{ email: dto.email }, { phone: dto.phone }],
      });
      if (exists) throw new ConflictException('Email or phone already exists');
  
      const passwordHash = await bcrypt.hash(dto.password, 10);
      const user = this.repo.create({
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        passwordHash,
      });
      return this.repo.save(user);
    }
  
    findAll() {
      return this.repo.find();
    }
  
    async findOne(id: string) {
      const user = await this.repo.findOne({ where: { id } });
      if (!user) throw new NotFoundException('User not found');
      return user;
    }
  
    async update(id: string, dto: UpdateUserDto) {
      const user = await this.findOne(id);
  
      if (dto.password) {
        user.passwordHash = await bcrypt.hash(dto.password, 10);
        delete (dto as any).password;
      }
  
      Object.assign(user, dto);
      return this.repo.save(user);
    }
  
    async remove(dto: RemoveUserDto) {
      const user = await this.findOne(dto.id);
      await this.repo.delete(user.id);
      return { deleted: true };
    }
  }