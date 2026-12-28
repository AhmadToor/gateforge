import { BadRequestException, ConflictException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateApiClientDto } from './dto/create-api-client.dto';
import { UpdateApiClientDto } from './dto/update-api-client.dto';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class ApiClientsService {
  constructor(
    private readonly Prisma : PrismaService
  ){}
  async create(createApiClientDto: CreateApiClientDto) {
    try {
      await this.Prisma.apiClient.create({data: createApiClientDto})
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error) {
        if (error.code === 'P2002') {
          throw new ConflictException('An API client with this value already exists');
        }
        if (error.code === 'P2003') {
          throw new BadRequestException('Invalid related record ID');
        }
      }

      throw new InternalServerErrorException('Failed to create API client');
}
  }

  async findAll() {
    try {
        return await this.Prisma.apiClient.findMany();
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch API clients');
    }
  }

  async findOne(id: string) {
    try {
      const client = await this.Prisma.apiClient.findUnique({ where: { id } });
      if (!client) {
        throw new NotFoundException(`API client with ID ${id} not found`);
      }
      return client;
    } catch (error) {
      if (error instanceof HttpException) {
      throw error;
    }

    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2023') {
      throw new BadRequestException('Invalid API client ID format');
    }
      throw new InternalServerErrorException('Failed to fetch API client');
    }
  }

  async update(id: string, updateApiClientDto: UpdateApiClientDto) {
    try {
        const apiClient = await this.Prisma.apiClient.update({
            where: { id },
            data: updateApiClientDto
        });
        return apiClient;
    } catch (error) {
        if (typeof error === 'object' && error !== null && 'code' in error) {
             if (error.code === 'P2025') {
              throw new NotFoundException(`API client with ID ${id} not found`);
            }
            if (error.code === 'P2002') {
              throw new ConflictException('An API client with this value already exists');
            }
            if (error.code === 'P2003') {
              throw new BadRequestException('Invalid related record ID');
            }
            if (error.code === 'P2023') {
              throw new BadRequestException('Invalid API client ID format');
            }
        }
        throw new InternalServerErrorException('Failed to update API client');
    }
  }

  async deactivate(id: string) {
    try {
      const apiClient = await this.Prisma.apiClient.update({
        where: { id },
        data: { isActive: false }
      });
      return apiClient;
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error) {
        if (error.code === 'P2025') {
          throw new NotFoundException(`API client with ID ${id} not found`);
        }
        if (error.code === 'P2023') {
              throw new BadRequestException('Invalid API client ID format');
            }
      }
      throw new InternalServerErrorException('Failed to deactivate API client');
    }
  }
}
