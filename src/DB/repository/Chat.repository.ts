import { InjectModel } from "@nestjs/mongoose";
import { User } from "../models";
import { dbRepository } from "./DB.repository";
import { Model } from "mongoose";
import { Chat } from "../models/Chat.model";


export class ChatRepository extends dbRepository<Chat>{
constructor(@InjectModel(Chat.name) protected readonly model: Model<Chat>){
    super(model)
}
}