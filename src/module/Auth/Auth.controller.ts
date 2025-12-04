import { Body, Controller, Patch, Post, UploadedFile, UploadedFiles, UseGuards, UseInterceptors } from "@nestjs/common";
import { confirmEmailDto, forgetPasswordDto, resendOtpDto, resetPasswordDto, SignInDTO, SignUpDTO } from "./DTO";
import { FileFieldsInterceptor, FileInterceptor } from "@nestjs/platform-express";
import { multerCloud, multerLocal } from "src/common/multer";
import { Auth, Token, UserDecrator, userRole } from "src/common";

import type { HUserDocument } from "src/DB";
import { AuthGuard } from "src/common/guards";
import { TokenType } from "src/common/enums/token.enum";
import { AuthService } from "./Auth.service";
import type { UserRequest } from "src/common/interfaces";

@Controller("/Auth")
export class AuthController{
constructor(private readonly userService:AuthService){}

@Post("/SignUp")
@UseInterceptors(
  FileFieldsInterceptor([
    { name: 'profilePic', maxCount: 1 },
    { name: 'coverPic', maxCount: 1 },
  ], multerCloud({ fileTypes: ['image/jpeg', 'image/png'] })))
SignUp(@Body() body:SignUpDTO,
@UploadedFiles() files: { profilePic?: Express.Multer.File[], coverPic?: Express.Multer.File[] }){
return this.userService.SignUp(body,files)
}
@Post("/resendotp")
reSend(@Body() body:resendOtpDto){
return this.userService.reSendOtp(body)
}
@Patch("/confirmemail")
confirmEmail(@Body() body:confirmEmailDto){
return this.userService.confirmEmail(body)
}
@Post("/login")
login(@Body() body:SignInDTO){
return this.userService.logIn(body)
}
@Post("/forgetPassword")
forgetPassword(@Body() body:forgetPasswordDto){
return this.userService.forgetPassword(body)
}
@Patch("/resetPassword")
resetpassword(@Body() body:resetPasswordDto){
return this.userService.resetPassword(body)
}
@Auth({typetoken:TokenType.refresh
  ,role:[userRole.user,userRole.admin]})
@Post("/refreshtoken")
refreshToken(
  @UserDecrator() user: UserRequest
  ){
return this.userService.refreshToken(user)
}

}

