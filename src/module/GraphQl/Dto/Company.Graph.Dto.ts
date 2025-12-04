import { Field, ObjectType } from "@nestjs/graphql";

@ObjectType()
export class GqlImageCompany {

  @Field()
  secure_url: string;

  @Field()
  public_id: string;
}

@ObjectType()
export class GqlCompany {
  @Field()
  companyName: string;

  @Field()
  description: string;

  @Field()
  industry: string;

  @Field()
  address: string;

  @Field()
  numberOfEmployees: string;

  @Field()
  compenyEmail: string;

  @Field()
  approvedByAdmin: boolean;

  @Field(() => GqlImageCompany 
, { nullable: true })
  Logo?: GqlImageCompany 
;

  @Field(() => GqlImageCompany 
, { nullable: true })
  coverPic?: GqlImageCompany 
;

  @Field(() => GqlImageCompany 
, { nullable: true })
  legalAttachment?: GqlImageCompany 
;
}
