import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";



@Schema()
export class Chat {

  @Prop({ type: Types.ObjectId, ref: "User", required: true })
  receiverId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "User", required: true })
  senderId: Types.ObjectId;

    @Prop({type: [{
        message: { type: String, required: true },
        senderId: { type: Types.ObjectId, ref: "User", required: true }
      }
    ],default: []})
  messages: {message: string;senderId: Types.ObjectId}[];

}
export const ChatSchema = SchemaFactory.createForClass(Chat);

export const ChatModel = MongooseModule.forFeature([
  { name: Chat.name, schema: ChatSchema }
]);

export type HChatDocument = HydratedDocument<Chat>
