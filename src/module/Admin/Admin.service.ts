import { BadGatewayException, BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { confirmEmailDto, forgetPasswordDto, loginWithgmail, resendOtpDto, SignInDTO, updatepasswordDTO, updateprofileDTO } from "./DTO";
import { UserRepository } from "src/DB/repository/user.repository";
import { Types } from "mongoose";
import { eventEmitter, OtpTypeEnum, userProvider } from "src/common";
import { CreateOTP } from "src/common/Service/Email/sendOtp";
import { OtpRepository } from "src/DB/repository/Otp.repository";
import { genreteHash } from "src/common/Hash/GenrateHash";
import crypto from 'crypto-js';
import { S3Service } from "src/common/Service/Email/S3Config";
import { createHash, Hash, randomUUID } from "node:crypto";
import { compareHash } from "src/common/Hash/compareHash";
import { GenerateTokens, TokenService } from "src/common/Service/Token";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import { UserRequest } from "src/common/interfaces";
import { NotFoundError } from "rxjs";

@Injectable()
export class AdminService{
constructor(
    private readonly userRepo:UserRepository,
    private readonly otpRepo:OtpRepository,
    private readonly s3Service:S3Service,
    private readonly genrateToken:GenerateTokens,
   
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
async updateprofile(
  body: updateprofileDTO,
  req:UserRequest
) {

  const { fName, lName, gender, DOB, phone } = body;
  const user=await this.userRepo.findOne({filter:{_id:req.user?._id,deletedAt: { $exists: false }}})
  if(!user) throw new NotFoundException("user not found")
    if(fName) user.fName=fName
    if(lName) user.lName=lName
    if(gender) user.gender=gender
    if(DOB) user.DOB=DOB
    if(phone){
  const HashPhone = crypto.AES.encrypt(
    phone,
    process.env.PHONE_SECRETKEY as string
  ).toString();
  user.phone=HashPhone
  }
  await user.save()
  return {message:"profile updated successfully",user}
}
async getProfile(
  req:UserRequest
) {

const user = await this.userRepo.findOne({
  filter: { _id: req.user!._id ,deletedAt: { $exists: false }},
  select: "phone profilePic.secure_url coverPic.secure_url -_id ",
});
if(!user) throw new NotFoundException("user not found") 
return {message:"done",user}
}
async updatePassword(
  body:updatepasswordDTO,
  req:UserRequest
) {
const {oldPassword,password}=body
const user = await this.userRepo.findOne({
  filter: { _id: req.user!._id,deletedAt: { $exists: false } },
});
if(!user) throw new NotFoundException("user not found") 
if(!await compareHash(oldPassword,user.password))throw new BadRequestException("please insert correct password")
const HashPassword=await genreteHash(password)
user.password=HashPassword
await user.save() 
return {message:"password updated succsess",user}
}
async uploadProImage(req: UserRequest, file: Express.Multer.File) {
  const user = await this.userRepo.findOne({ filter: { _id: req.user!._id ,deletedAt: { $exists: false } } });
  if (!user) throw new NotFoundException("User not found");

  const Key = await this.s3Service.uploadFile({
    path: `ProfileImage/${user.assetFolderId}`,
    file: file
  });
  if (!Key) throw new BadRequestException("Failed to upload image");

  const profilePicData = {
    secure_url: `https://${process.env.AWS_BUCKETNAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${Key}`,
    public_id: Key
  };

  if (user.profilePic?.public_id) {
    await this.s3Service.deleteFile({ Key: user.profilePic.public_id });
  }

  user.profilePic = profilePicData;
  await user.save();

  return {message: "Profile Image Uploaded"}
}
async uploadCoverImage(req: UserRequest, file: Express.Multer.File) {
  const user = await this.userRepo.findOne({ filter: { _id: req.user!._id ,deletedAt: { $exists: false }} });
  if (!user) throw new NotFoundException("User not found");

  const Key = await this.s3Service.uploadFile({
    path: `CoverImage/${user.assetFolderId}`,
    file: file
  });
  if (!Key) throw new BadRequestException("Failed to upload image");

  const coverPicData = {
    secure_url: `https://${process.env.AWS_BUCKETNAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${Key}`,
    public_id: Key
  };

  if (user.coverPic?.public_id) {
    await this.s3Service.deleteFile({ Key: user.coverPic.public_id });
  }

  user.coverPic = coverPicData;
  await user.save();

  return {message: "Cover Image Uploaded"}
}
async deleteProImage(req: UserRequest) {
  const user = await this.userRepo.findOne({ filter: { _id: req.user!._id ,deletedAt: { $exists: false } } });
  if (!user) throw new NotFoundException("User not found");

   if(!user.profilePic?.public_id) {
    throw new BadRequestException("No profile image to delete");
   }
  await this.s3Service.deleteFile({ Key: user.profilePic.public_id });
  user.profilePic = undefined;
  await user.save();

  return {message: "profile Image Deleted successfully"}
}
async deleteCoverImage(req: UserRequest) {
  const user = await this.userRepo.findOne({ filter: { _id: req.user!._id,deletedAt: { $exists: false } } });
  if (!user) throw new NotFoundException("User not found");

   if(!user.coverPic?.public_id) {
    throw new BadRequestException("No profile image to delete");
   }
  await this.s3Service.deleteFile({ Key: user.coverPic.public_id });
  user.coverPic = undefined;
  await user.save();

  return {message: "Cover Image Deleted successfully"}
}
async deleteUser(id:Types.ObjectId,req: UserRequest) {
  const user = await this.userRepo.findOne({
    filter: { _id: id, deletedAt: { $exists: false } }
  });

  if (!user) throw new NotFoundException("User not found");

  user.deletedAt = new Date();
  user.updatedBy = req.user!._id;

  await user.save();

  return { message: "User soft-deleted successfully" };
}


}