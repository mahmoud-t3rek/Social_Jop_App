import { InjectModel } from "@nestjs/mongoose";
import { Application, User } from "../models";
import { dbRepository } from "./DB.repository";
import { Model } from "mongoose";


export class ApplicationRepository extends dbRepository<Application>{
constructor(@InjectModel(Application.name) protected readonly model: Model<Application>){
    super(model)
}
}