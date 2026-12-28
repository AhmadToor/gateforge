import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

export class CreateApiClientDto {
    @IsString()
    @MaxLength(20)
    @IsNotEmpty()
    name: string;
    @IsString()
    @MaxLength(500)
    @IsOptional()
    description?: string;
}
