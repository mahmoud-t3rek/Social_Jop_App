import multer, { MulterError } from "multer";
import { Request } from "express";

import { BadRequestException } from "@nestjs/common";
import { fileValidation } from "./multer.validation";
import os from "os"
import { storageType } from "../enums/multer.enums";

export const multerCloud= (
 {
    fileTypes=fileValidation.image,
    storetype=storageType.cloud,
    maxsize=5
}:{
fileTypes?:string[],
storetype?:storageType
maxsize?:number
}
) => {

  return {
    storage:storetype===storageType.cloud?multer.memoryStorage():multer.diskStorage({
destination:os.tmpdir(),
filename(req:Request, file:Express.Multer.File, cb){
cb(null,`${Date.now()}_${file.originalname}`)
}
}),
 fileFilter: (req:Request, file:Express.Multer.File, cb:Function)=>{
    if(!fileTypes.includes(file.mimetype)){
    cb(new BadRequestException("Invalid file type"), false);
    }
    else{
     cb(null, true)
     }

}


  }
};