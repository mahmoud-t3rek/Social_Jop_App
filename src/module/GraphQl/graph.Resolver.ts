import { Resolver, Query } from "@nestjs/graphql";
import { UserService } from "../User/user.service";
import { UserRepository } from "src/DB/repository/user.repository";
import { CompanyRepository } from "src/DB";
import { AllDataResponse } from "./Dto/Graph.Dto";
import { SkipThrottle } from "@nestjs/throttler";
import crypto from 'crypto-js';
@Resolver()
export class AllDataResolver {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly CompanyRepo: CompanyRepository,
  ) {}
@SkipThrottle()
 @Query(() => AllDataResponse)

 async getAllData() {
const Pastusers = await this.userRepo.find({ filter: { deletedAt: { $exists: false } } });

const users = Pastusers.map(user => ({
  ...user.toObject(),
  phone: crypto.AES.decrypt(user.phone, process.env.PHONE_SECRETKEY!).toString(crypto.enc.Utf8),
}));

    const companies = await this.CompanyRepo.find({filter:{}});

    return { users, companies };
  }
}
