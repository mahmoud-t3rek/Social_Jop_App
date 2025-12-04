import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { HydratedDocument, Types } from "mongoose";
import { OtpTypeEnum, userGender, userProvider, userRole } from "src/common";
import { HOtpDocument } from "./otp.model";
import crypto from 'crypto-js';
@Schema()
export class User {

  @Prop({ type: String, minLength: 3, maxLength: 10, required: true, trim: true })
  fName: string;

  @Prop({ type: String, minLength: 3, maxLength: 10, required: true, trim: true })
  lName: string;

  @Prop({
    type: String,
    required: function () {
      return this.provider === userProvider.google ? false : true;
    },
    trim: true
  })
  password: string;

  @Prop({ type: String, unique: true, required: true, trim: true })
  email: string;

  @Prop({
    type: String,
    enum: userRole,
    required: function () {
      return this.provider === userProvider.google ? false : true;
    },
    default: userRole.user
  })
  role: userRole;

  @Prop({
    type: String,
    enum: userProvider,
    required: true,
    default: userProvider.system
  })
  provider: userProvider;

  @Prop({
    type: String,
    enum: userGender,
    required: function () {
      return this.provider === userProvider.google ? false : true;
    },
    default: userGender.male
  })
  gender: userGender;

  @Prop({
    type: Number,
    min: 18,
    max: 60,
    
  })
  age: number;

  @Prop({
    type: String,
    required: function () {
      return this.provider === userProvider.google ? false : true;
    }
  })
  phone: string;

  @Prop({ type: Boolean })
  confirmed: boolean;

  @Prop({
    type: String,
    required: function () {
      return this.provider === userProvider.google ? false : true;
    }})
  DOB: string;


  @Prop({ type: Date })
  deletedAt: Date;

  @Prop({ type: Date })
  bannedAt: Date;

  @Prop({ type: Types.ObjectId, ref: "User" })
  updatedBy: Types.ObjectId;

  @Prop({
    type: {
      secure_url: String,
      public_id: String
    }
  })
  profilePic;

  @Prop({
    type: {
      secure_url: String,
      public_id: String
    }
  })
  coverPic;
 
    @Prop({ type: String }) 
    assetFolderId: string;
  otp?:HOtpDocument[]

  changeCredentialTime: Date;
}

export const userSchema = SchemaFactory.createForClass(User);

userSchema.virtual("username").get(function () {
  return `${this.fName}${this.lName}`;
});
userSchema.virtual('otp',{
  localField:"_id",
  foreignField:"createdBy",
  ref:"Otp",
   justOne: false

})
export const UserModel = MongooseModule.forFeature([
  { name: User.name, schema: userSchema }
]);

export type HUserDocument = HydratedDocument<User>;
userSchema.pre("save", function (next) {
  if (this.DOB) {
    const today = new Date();
    const birthDate = new Date(this.DOB);

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    this.age = age;
  }

  next();
});

userSchema.pre("save", function (next) {
  if (!this.isModified("phone")) return next(); 

  if (this.phone) {
    this.phone = crypto.AES.encrypt(
      this.phone,
      process.env.PHONE_SECRETKEY as string
    ).toString();
  }

  next();
});

userSchema.methods.toJSON = function () {
  const obj = this.toObject();

  if (obj.phone) {
    obj.phone = crypto.AES.decrypt(
      obj.phone,
      process.env.PHONE_SECRETKEY as string
    ).toString(crypto.enc.Utf8);
  }

  return obj;
};
