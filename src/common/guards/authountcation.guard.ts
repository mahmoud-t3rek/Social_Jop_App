
import { Injectable, CanActivate, ExecutionContext, BadRequestException } from '@nestjs/common';

import { Reflector } from '@nestjs/core';
import { Token_Type } from 'src/common/decorators';
import { TokenService } from '../Service/Token';
import { UserRequest } from '../interfaces';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(private readonly tokenService:TokenService,
      private reflector:Reflector
    ){}
 async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
     try {
    let req :any 
    let authorization:string=""
    const tokentype=this.reflector.get(Token_Type,context.getHandler())

        if(context.getType()=="http"){
       req= context.switchToHttp().getRequest<UserRequest>(); 
       authorization=req.headers.authorization

    }
     const [prefix,token]=authorization?.split(" ") || []

     if(!prefix || !token){
        throw new BadRequestException("Invalid Token")
     }

     const signature=await this.tokenService.GetSignutre(prefix,tokentype)
     if(!signature){
        throw new BadRequestException("Invalid signature")
     }
     const {user,decoded}=await this.tokenService.Decoded_Token(token,signature)
     
       req.user = user;
      req.decoded = decoded;
      req.tokenTypes = tokentype;
     
    return true

     } catch (error) {
        throw new BadRequestException(error.message)
     } 
    
    }
}

  
 