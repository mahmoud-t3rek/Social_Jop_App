import { Body, Controller, Delete, Get, Param, Patch, Post, UploadedFile, UploadedFiles, UseInterceptors } from "@nestjs/common";
import { AdminService } from "./Admin.service";
import { confirmEmailDto, forgetPasswordDto, IDDto, resendOtpDto, SignInDTO, updatepasswordDTO, updateprofileDTO } from "./DTO";
import { FileFieldsInterceptor, FileInterceptor } from "@nestjs/platform-express";
import { multerCloud, multerLocal } from "src/common/multer";
import { UserDecrator, userRole } from "src/common";
import { TokenType } from "src/common/enums/token.enum";
import { Auth } from '../../common/decorators/auth.dercrator';
import type { UserRequest } from "src/common/interfaces";

@Controller("/users")
export class UserController{
constructor(private readonly userService:AdminService){}
@Auth({
  typetoken:TokenType.access
  ,role:[userRole.user,userRole.admin
]})
@Post("/updateprofile")
updateprofile(@Body() body:updateprofileDTO,@UserDecrator() user: UserRequest){
return this.userService.updateprofile(body,user)
}
@Auth({ typetoken:TokenType.access
  ,role:[userRole.user,userRole.admin]})
@Get("/getprofile")
getProfile(@UserDecrator() user: UserRequest){
return this.userService.getProfile(user)
}
@Auth({ typetoken:TokenType.access
  ,role:[userRole.user,userRole.admin]})
@Post('updatepassword')
updatepassword(@Body() body:updatepasswordDTO,
  @UserDecrator() user:UserRequest
){
  return this.userService.updatePassword(body,user)
}
@Auth({ 
  typetoken:TokenType.access
  ,role:[userRole.user,userRole.admin
 ]})
@Patch('profileimage')
@UseInterceptors(FileInterceptor('profilePic',multerCloud({fileTypes:['image/jpeg','image/png']})))
uploadProImage(
  @UserDecrator() user:UserRequest,
@UploadedFile()  file:Express.Multer.File
){
  return this.userService.uploadProImage(user,file)
}

@Auth({ 
  typetoken:TokenType.access
  ,role:[userRole.user,userRole.admin
  ]})
@Patch('coverimage')
@UseInterceptors(FileInterceptor('CoverImage',multerCloud({fileTypes:['image/jpeg','image/png']})))
uploadCoverImage(
  @UserDecrator() user:UserRequest,
@UploadedFile()  file:Express.Multer.File
){
  return this.userService.uploadCoverImage(user,file)
}


@Auth({ 
  typetoken:TokenType.access
  ,role:[userRole.user,userRole.admin
  ]})
@Delete('profileimage')
deleteproImage(
  @UserDecrator() user:UserRequest,
){
  return this.userService.deleteProImage(user)
}

@Auth({ 
  typetoken:TokenType.access
  ,role:[userRole.user,userRole.admin
  ]})
@Delete('coverimage')
deleteCoverImage(
  @UserDecrator() user:UserRequest,
){
  return this.userService.deleteCoverImage(user)
}

@Auth({ 
  typetoken:TokenType.access
  ,role:[userRole.admin]
})
@Delete('/:Id')
SoftDelete(
  @Param() param: IDDto,
  @UserDecrator() user:UserRequest,
){
  return this.userService.deleteUser(param.Id,user)
}

}

