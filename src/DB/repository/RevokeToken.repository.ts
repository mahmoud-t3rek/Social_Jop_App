import { HydratedDocument, Model } from "mongoose";
import { dbRepository } from "./DB.repository";
import { RevokeToken } from "../models/RevokeToken.model";
import { InjectModel } from "@nestjs/mongoose";



export class RevokeTokenReposotry extends dbRepository<RevokeToken>{
constructor(@InjectModel(RevokeToken.name) protected readonly model:Model<RevokeToken>){
    super(model)
}

}




