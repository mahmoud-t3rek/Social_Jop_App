import { Module } from "@nestjs/common";
import { OtpModel, UserModel } from "src/DB";
import { UserController } from "./Admin.controller";
import { AdminService } from "./Admin.service";
import { UserRepository } from "src/DB/repository/user.repository";
import { OtpRepository } from "src/DB/repository/Otp.repository";
import { S3Service } from "src/common/Service/Email/S3Config";
import { GenerateTokens, TokenService } from "src/common/Service/Token";
import { JwtService } from "@nestjs/jwt";
import { RevokeTokenReposotry } from "src/DB/repository/RevokeToken.repository";
import { RevokeTokenModel } from "src/DB/models/RevokeToken.model";



@Module({
    imports:[UserModel,OtpModel,RevokeTokenModel],
    controllers:[UserController],
    providers:[AdminService,UserRepository,OtpRepository,S3Service,TokenService,GenerateTokens,JwtService,RevokeTokenReposotry]
})

export class AdminModule{}