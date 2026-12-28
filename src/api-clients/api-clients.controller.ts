import { Controller, Get, Post, Body, Patch, Param, UseGuards } from '@nestjs/common';
import { ApiClientsService } from './api-clients.service';
import { CreateApiClientDto } from './dto/create-api-client.dto';
import { UpdateApiClientDto } from './dto/update-api-client.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('admin/clients')
@UseGuards(JwtAuthGuard)
export class ApiClientsController {
  constructor(private readonly apiClientsService: ApiClientsService) {}

  @Post()
  create(@Body() createApiClientDto: CreateApiClientDto) {
    return this.apiClientsService.create(createApiClientDto);
  }

  @Get()
  findAll() {
    return this.apiClientsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.apiClientsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateApiClientDto: UpdateApiClientDto) {
    return this.apiClientsService.update(id, updateApiClientDto);
  }

  @Patch(':id')
  deactivate(@Param('id') id: string) {
    return this.apiClientsService.deactivate(id);
  }
}
