import { Field, ObjectType } from "@nestjs/graphql";
import { userGender, userRole } from "src/common";
import crypto from 'crypto-js';
@ObjectType()
export class GqlImage {
  @Field()
  secure_url: string;

  @Field()
  public_id: string;

}
@ObjectType()
export class GqlUser {
  @Field()
  fName: string;

   @Field()
  lName: string;

  @Field()
  email: string;

  @Field()
  gender: userGender;

  @Field()
  role: userRole;

  @Field()
  DOB: string;

 @Field()
  phone: string;

@Field(() => GqlImage, { nullable: true })
profilePic?: GqlImage;

@Field(() => GqlImage, { nullable: true })
coverPic?: GqlImage;

}