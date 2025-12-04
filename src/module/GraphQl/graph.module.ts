import { Module } from '@nestjs/common';
import { CompanyModel, CompanyRepository, UserModel } from 'src/DB';
import { AllDataResolver } from './graph.Resolver';
import { UserRepository } from 'src/DB/repository/user.repository';

@Module({
  imports:[UserModel,CompanyModel],
  providers: [AllDataResolver,UserRepository,CompanyRepository]
})
export class GraphModule {}
