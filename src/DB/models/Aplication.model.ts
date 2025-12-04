import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { StatusType } from "src/common/enums/Apllication.enums";


@Schema()
export class Application {

  @Prop({ type: Types.ObjectId, ref: "Jop", required: true })
  jobId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "User", required: true })
  userId: Types.ObjectId;

  @Prop({
    type: {
      secure_url: { type: String },
      public_id: { type: String }
    },
    required: true
  })
  userCV: {
    secure_url: string;
    public_id: string;
  };

  @Prop({ type: String, enum: StatusType, default: StatusType.PENDING })
  status: StatusType;

}

export const ApplicationSchema = SchemaFactory.createForClass(Application);

export const ApplicationModel = MongooseModule.forFeature([
  { name: Application.name, schema: ApplicationSchema }
]);

export type HApplicationDocument = HydratedDocument<Application>;
