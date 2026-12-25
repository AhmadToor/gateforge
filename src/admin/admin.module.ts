import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { DatabaseModule } from '../database/prisma.module';

@Module({
  imports: [DatabaseModule],
  providers: [AdminService],
  exports: [AdminService]
})
export class AdminModule {}
