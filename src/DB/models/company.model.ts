import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { HydratedDocument, Types } from "mongoose";

@Schema()
export class Company {

  @Prop({ type: String, minLength: 2, maxLength: 15, required: true, unique: true })
  companyName: string;

  @Prop({ type: String, minLength: 10, maxLength: 200, required: true })
  description: string;

  @Prop({ type: String, required: true })
  industry: string;

  @Prop({ type: String, required: true })
  address: string;

  @Prop({ type: String, required: true })
  numberOfEmployees: string;

  @Prop({ type: String, unique: true, required: true, trim: true })
  compenyEmail: string;

  @Prop({ type: Boolean, required: true })
  approvedByAdmin: boolean;

  @Prop({ type: Date })
  deletedAt: Date;

  @Prop({ type: Date })
  bannedAt: Date;

  @Prop({ type: Types.ObjectId, ref: "User" })
  CreatedBy: Types.ObjectId;

  @Prop({ type: [Types.ObjectId], ref: "User" })
  HRs: Types.ObjectId[];

  @Prop({
    type: {
      secure_url: String,
      public_id: String
    }
  })
  Logo;

  @Prop({
    type: {
      secure_url: String,
      public_id: String
    }
  })
  coverPic;

  @Prop({
    type: {
      secure_url: String,
      public_id: String
    }
  })
  legalAttachment;

}

export const CompanySchema = SchemaFactory.createForClass(Company);

export const CompanyModel = MongooseModule.forFeature([
  { name: Company.name, schema: CompanySchema }
]);

export type HCompanyDocument = HydratedDocument<Company>;
