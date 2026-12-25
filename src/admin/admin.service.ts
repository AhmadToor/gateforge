import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class AdminService {
    constructor(private readonly Prisma:PrismaService) {}
    async findByEmail(email: string) {
        return this.Prisma.admin.findUnique({
            where: { email },
        })
    };
    async findById(id:string){
        return this.Prisma.admin.findUnique({
            where: { id },
        })
    }
}
