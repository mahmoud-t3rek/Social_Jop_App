import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { JobLocationType, SeniorityLevelType, WorkingTimeType } from "src/common/enums/jop.enums";

@Schema({ timestamps: true })
export class Job {

  @Prop({ type: String, minLength: 2, maxLength: 60, required: true })
  jobTitle: string;

  @Prop({
    type: String,
    enum: JobLocationType,
    required: true,
    default: JobLocationType.ONSITE
  })
  jobLocation: JobLocationType;

  @Prop({
    type: String,
    enum: WorkingTimeType,
    required: true,
    default: WorkingTimeType.FULL_TIME
  })
  workingTime: WorkingTimeType;

  @Prop({
    type: String,
    enum: SeniorityLevelType,
    required: true
  })
  seniorityLevel: SeniorityLevelType;

  @Prop({ type: String, minLength: 10, maxLength: 500, required: true })
  jobDescription: string;

  @Prop({ type: [String], required: true })
  technicalSkills: string[];

  @Prop({ type: [String], required: true })
  softSkills: string[];

  @Prop({ type: Types.ObjectId, ref: "User", required: true })
  addedBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "User" })
  updatedBy: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  closed: boolean;

  @Prop({ type: Types.ObjectId, ref: "Company", required: true })
  companyId: Types.ObjectId;
}

export const JobSchema = SchemaFactory.createForClass(Job);

export const JobModel = MongooseModule.forFeature([
  { name: Job.name, schema: JobSchema }
]);

export type HJobDocument = HydratedDocument<Job>;
