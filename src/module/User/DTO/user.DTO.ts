import { PartialType } from "@nestjs/mapped-types";
import { IsDateString, IsEmail, IsEnum, IsMongoId, IsNotEmpty, IsNumber, IsString, IsStrongPassword, Length, Max, min, Min, ValidateIf } from "class-validator";
import { Types } from "mongoose";
import { userGender, userProvider, userRole } from "src/common";
import { atLeastOne } from "src/common/decorators/optional.decrator";
import { IsAdult, IsMatchFeilds } from "src/common/decorators/user.decrator";

export class SignUpDTO{
  @IsString()
  @Length(3, 8)
  @IsNotEmpty()
  fName: string;

  @IsString()
  @Length(3, 8)
  @IsNotEmpty()
  lName: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsStrongPassword()
  @IsNotEmpty()
  password: string;

  @ValidateIf((data: SignUpDTO) => Boolean(data.password))
  @IsMatchFeilds(['password'])
  @IsNotEmpty()
  Cpassword: string;


  @IsEnum(userGender)
  gender: userGender;

  @IsEnum(userRole)
  role: userRole;

 @IsDateString()
  @IsNotEmpty()
  @IsAdult(18) 
  DOB: string;

  @IsString()
  @Length(11, 11)
  @IsNotEmpty()
  phone: string;
}
@atLeastOne(['fName','lName',"gender","DOB","phone"])
export class updateprofileDTO extends PartialType(SignUpDTO){
}

export class resendOtpDto {
   @IsEmail()
   @IsNotEmpty()
   email: string;
}
export class confirmEmailDto extends resendOtpDto {
  @IsString()
  @IsNotEmpty()
 
   otp:string
}
export class  updatepasswordDTO{
  @IsString()
  @IsNotEmpty()
  oldPassword:string;

 @IsStrongPassword()
  @IsNotEmpty()
  password: string;

  @ValidateIf((data: updatepasswordDTO) => Boolean(data.password))
  @IsMatchFeilds(['password'])
  @IsNotEmpty()
  Cpassword: string;
}

export class SignInDTO extends resendOtpDto{
  @IsString()
   @IsNotEmpty()
  password:string
}
export class forgetPasswordDto extends resendOtpDto{
}

export class loginWithgmail {
   @IsString()
  @IsNotEmpty()
idToken:string
}

export class IDDto{
   @IsNotEmpty()
   @IsMongoId()
  Id:Types.ObjectId
}