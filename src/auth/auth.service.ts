import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AdminService } from '../admin/admin.service';
import { LoginDto } from './dto/login.dto';
import * as argon2 from 'argon2';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(
        private readonly adminService: AdminService,
        private readonly jwtService: JwtService
    ) {}
    async login(loginDto: LoginDto) {
        const admin = await this.adminService.findByEmail(
            loginDto.email.toLowerCase().trim()
        );
        if (!admin || !admin.isActive) {
            throw new UnauthorizedException('Invalid credentials');
        }
        let passwordMatch: boolean;
        try {
        passwordMatch = await argon2.verify(admin.passwordHash, loginDto.password);
        } catch (error) {
            throw new UnauthorizedException('Invalid credentials');
        }
        if (!passwordMatch) {
            throw new UnauthorizedException('Invalid credentials');
        }
        const payload = {
            sub: admin.id,
            email: admin.email,
        }
        const accessToken = await this.jwtService.signAsync(payload);
        return {
            accessToken,
            tokenType: 'Bearer',
            admin: {
                id: admin.id,
                email: admin.email,
                isActive: admin.isActive,
            }
        }

    }
}
