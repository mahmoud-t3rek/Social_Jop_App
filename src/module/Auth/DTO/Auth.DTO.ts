import { IsDateString, IsEmail, IsEnum, IsNotEmpty, IsNumber, IsString, IsStrongPassword, Length, Max, min, Min, ValidateIf } from "class-validator";
import { userGender, userProvider, userRole } from "src/common";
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
export class resetPasswordDto extends confirmEmailDto {
 @IsStrongPassword()
  @IsNotEmpty()
  password: string;

  @ValidateIf((data: SignUpDTO) => Boolean(data.password))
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