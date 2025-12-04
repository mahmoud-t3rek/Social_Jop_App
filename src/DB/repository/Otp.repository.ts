import { InjectModel } from "@nestjs/mongoose";
import { Otp, User } from "../models";
import { dbRepository } from "./DB.repository";
import { Model } from "mongoose";



export class OtpRepository extends dbRepository<Otp>{
constructor(@InjectModel(Otp.name) protected readonly model: Model<Otp>){
    super(model)
}
}