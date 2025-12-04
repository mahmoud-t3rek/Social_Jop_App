import { InjectModel } from "@nestjs/mongoose";
import { User } from "../models/user.model";
import { dbRepository } from "./DB.repository";
import { Model } from "mongoose";


export class UserRepository extends dbRepository<User>{
constructor( @InjectModel('User') protected readonly model: Model<User>){
    super(model)
}
}