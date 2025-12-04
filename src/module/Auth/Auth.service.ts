import { BadGatewayException, BadRequestException, ConflictException, Injectable } from "@nestjs/common";
import { confirmEmailDto, forgetPasswordDto, loginWithgmail, resendOtpDto, resetPasswordDto, SignInDTO, SignUpDTO } from "./DTO";
import { UserRepository } from "src/DB/repository/user.repository";
import { Types } from "mongoose";
import { eventEmitter, OtpTypeEnum, userProvider, userRole } from "src/common";
import { CreateOTP } from "src/common/Service/Email/sendOtp";
import { OtpRepository } from "src/DB/repository/Otp.repository";
import { genreteHash } from "src/common/Hash/GenrateHash";
import crypto from 'crypto-js';
import { S3Service } from "src/common/Service/Email/S3Config";
import { createHash, randomUUID } from "node:crypto";
import { compareHash } from "src/common/Hash/compareHash";
import { GenerateTokens, TokenService } from "src/common/Service/Token";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import { IsUUID } from "class-validator";
import { HUserDocument } from "src/DB";
import { RevokeTokenReposotry } from "src/DB/repository/RevokeToken.repository";
import { UserRequest } from "src/common/interfaces";

@Injectable()
export class AuthService{
constructor(
    private readonly userRepo:UserRepository,
    private readonly otpRepo:OtpRepository,
    private readonly s3Service:S3Service,
    private readonly genrateToken:GenerateTokens,
    private readonly RevokeToken:RevokeTokenReposotry,
   
){}
  private async sendOtp(userId:Types.ObjectId,otpType?:OtpTypeEnum){
 const otp=await CreateOTP()
 await this.otpRepo.create({
  code:otp.toString(),
  createdBy:userId,
  otpEnum:otpType ,
  expireAt:new Date(Date.now()+60*1000),

 })
 return {otp}
 
  }
async SignUp(
  body: SignUpDTO,
  files: { profilePic?: Express.Multer.File[], coverPic?: Express.Multer.File[] }
) {

  const { fName, lName, email, password, gender, role, DOB,phone } = body;


  const findEmail = await this.userRepo.findOne({ filter: { email } });
  if (findEmail) throw new BadRequestException("email already exist");

  const HashPassword = await genreteHash(password);
 

  let profilePicData: any = undefined;
  let coverPicData: any = undefined;

  const assetFolderId = randomUUID();


  if (files.profilePic?.[0]) {
    const image = files.profilePic[0];
    const Key = await this.s3Service.uploadFile({
      path: `ProfileImage/${assetFolderId}`,
      file: image,
    });

    if (!Key)
      throw new BadRequestException("Failed to upload profile image");

    profilePicData = {
      secure_url: `https://${process.env.AWS_BUCKETNAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${Key}`,
      public_id: Key
    };
  }


  if (files.coverPic?.[0]) {
    const image = files.coverPic[0];
    const Key = await this.s3Service.uploadFile({
      path: `CoverImage/${assetFolderId}`,
      file: image,
    });

    if (!Key)
      throw new BadRequestException("Failed to upload cover image");

    coverPicData = {
      secure_url: `https://${process.env.AWS_BUCKETNAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${Key}`,
      public_id: Key
    };
  }

  const user = await this.userRepo.create({
    fName,
    lName,
    email,
    password: HashPassword,
    provider:userProvider.system,
    gender,
    role,
    phone,
    DOB,
    profilePic: profilePicData ,
    coverPic: coverPicData ,
    assetFolderId:assetFolderId
  });

  const {otp}=await this.sendOtp(user._id, OtpTypeEnum.confirm_Email);
  await eventEmitter.emit(OtpTypeEnum.confirm_Email,{email,otp})

  return{message:"done", user};
}
async reSendOtp(body:resendOtpDto){
  const {email}=body
  const user=await this.userRepo.findOne({filter:{
    email,confirmed:{$exists:false} },
    options:{
      populate:{
        path:"otp"
      }
    }
, })
if(!user){
  throw new BadRequestException("user not exist")
}
if((user?.otp as any).length>0){
  throw new BadRequestException("otp is already sent")
}
await this.sendOtp(user._id as unknown as Types.ObjectId)
  return {massege:"otp send successfuilly"}
}
async confirmEmail(body:confirmEmailDto){
  const {email,otp}=body
  const user=await this.userRepo.findOne({filter:{
    email,confirmed:{$exists:false} },
    options:{
      populate:{
        path:"otp"
      }
    }
, })
if(!user){
  throw new BadRequestException("user not exist or confirmed")
}

if( !await compareHash(otp,(user.otp as any)[0].code)){
  throw new BadRequestException("otp is already sent")
}
 
user.confirmed=true
await user.save()
await this.otpRepo.DeleteOne({createdBy:user._id});
return {message:"email confirmed"}

}  
async logIn(body:SignInDTO){
  const {email,password}=body
  const user=await this.userRepo.findOne({filter:{
    email,confirmed:{$exists:true},
    deletedAt: { $exists: false },
    provider:userProvider.system
   } })
if(!user){
  throw new BadRequestException("user not exist or notconfirmed")
}
if(!await compareHash(password,user.password)){
  throw new BadRequestException("password or email InCorrect")
}
const{access_Token,Refresh_Token}= await this.genrateToken.Generate_access(user)
return {massege:"done",access_Token , Refresh_Token,user}

}  
async loginWithgmail(body:loginWithgmail){
 const {idToken}=body
const client = new OAuth2Client();
async function verify() {
  const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.WEB_CLIENT_ID!, 
      
  });
  const payload = ticket.getPayload();
  if (!payload || !payload.email) {
      throw new BadRequestException('Invalid Google token');
    }
  
  return payload
  
}


const {email,name,email_verified,picture}=await verify() as TokenPayload
let user = await this.userRepo.findOne({filter:{ email:email} });

  const [fName, lName] = name?.split(' ') ?? ['User', ''];

if (!user) {
  user = await this.userRepo.create({
    email:email!,
    fName,
    lName,
    confirmed: email_verified!,
    provider: userProvider.google,
  });
}
if (user.provider === userProvider.system) {
  throw new BadRequestException("you must login on system");
}

const tokens= await this.genrateToken.Generate_access(user)
return { message: "success LogIn", ...tokens }
}
async forgetPassword(body:forgetPasswordDto){
  const {email}=body
  const user=await this.userRepo.findOne({filter:{
    email,confirmed:{$exists:true},
   }
    })
if(!user){
  throw new BadRequestException("user not exist or confirmed")
}

await this.sendOtp(user._id as unknown as Types.ObjectId,OtpTypeEnum.forget_Password)
return { message: "please check your email"}
}  
async resetPassword(body:resetPasswordDto){
  const {email,otp,password}=body
  const user=await this.userRepo.findOne({filter:{
    email,confirmed:{$exists:true},
   },options:{
    populate:{
      path:"otp"
   }
  }
  })
if(!user){
  throw new BadRequestException("user not exist or confirmed")
}
if(!await compareHash(otp,(user.otp as any)[0].code)){
  throw new BadRequestException("otp incorrect")
}
const HashPassword= await genreteHash(password)
user.password=HashPassword as unknown as string
await user.save()
await this.otpRepo.DeleteOne({createdBy:user._id})
return { message: "password reset sucess"}
}  
async refreshToken(req: UserRequest){
  
 const findJti=await this.RevokeToken.findOne({filter:{TokenId:req.decoded?.jti!}})
 if(!findJti){
  throw new BadRequestException("Invalid refresh token")
 }
const{access_Token,Refresh_Token}= await this.genrateToken.Generate_Refresh(req.user!)
await this.RevokeToken.DeleteOne({TokenId:req.decoded?.jti!})
return {massege:"done",access_Token , Refresh_Token}

}  
}