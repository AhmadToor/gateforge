import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AdminService } from "../../admin/admin.service";

interface JwtPayload {
    sub: string;
    email: string;
}
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
   constructor(
    private readonly configService: ConfigService,
    private readonly adminService: AdminService
   ) {
        const jwtSecret = configService.getOrThrow<string>('JWT_SECRET');
        if (!jwtSecret) {
            throw new Error('JWT_SECRET is not defined in the environment variables');
        }
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: jwtSecret,
        });
    }

    async validate(payload: JwtPayload) {
        const admin = await this.adminService.findById(payload.sub);
        if (!admin || !admin.isActive) {
            throw new UnauthorizedException('Admin is not authorized!');
        }
        return { id: admin.id, email: admin.email, role: admin.role };
    }

}