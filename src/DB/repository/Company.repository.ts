import { InjectModel } from "@nestjs/mongoose";
import { Company, User } from "../models";
import { dbRepository } from "./DB.repository";
import { Model } from "mongoose";


export class CompanyRepository extends dbRepository<Company>{
constructor(@InjectModel(Company.name) protected readonly model: Model<Company>){
    super(model)
}
}