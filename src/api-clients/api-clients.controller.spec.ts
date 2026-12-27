import { Test, TestingModule } from '@nestjs/testing';
import { ApiClientsController } from './api-clients.controller';
import { ApiClientsService } from './api-clients.service';

describe('ApiClientsController', () => {
  let controller: ApiClientsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ApiClientsController],
      providers: [ApiClientsService],
    }).compile();

    controller = module.get<ApiClientsController>(ApiClientsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
