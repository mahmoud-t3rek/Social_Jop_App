import { InjectModel } from "@nestjs/mongoose";
import { Job, User } from "../models";
import { dbRepository } from "./DB.repository";
import { Model } from "mongoose";


export class JobRepository extends dbRepository<Job>{
constructor(@InjectModel(Job.name) protected readonly model: Model<Job>){
    super(model)
}
}