import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type HRevokeTokenDocument = HydratedDocument<RevokeToken>;

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})
export class RevokeToken {

  @Prop({ type: Types.ObjectId, required: true, ref: "User" })
  userId: Types.ObjectId;

  @Prop({ type: String, required: true })
  TokenId: string;

  @Prop({ type: Date })
  expireAt: Date;
}

export const RevokeTokenSchema = SchemaFactory.createForClass(RevokeToken);

export const RevokeTokenModel =MongooseModule.forFeature([
  { name: RevokeToken.name, schema: RevokeTokenSchema }
]);

