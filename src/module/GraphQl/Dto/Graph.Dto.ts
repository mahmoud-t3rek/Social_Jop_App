import { Field, ObjectType } from '@nestjs/graphql';
import { userGender, userRole } from 'src/common';
import { GqlUser } from './user.Graph.dto';
import { GqlCompany } from './Company.Graph.Dto';






@ObjectType()
export class AllDataResponse {
  @Field(() => [GqlUser])
  users: GqlUser[];

  @Field(() => [GqlCompany])
  companies: GqlCompany[];
}