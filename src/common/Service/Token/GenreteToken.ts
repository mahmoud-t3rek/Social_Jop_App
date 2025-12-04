import { HUserDocument } from "src/DB";
import { v4 as uuidv4 } from "uuid";
import { TokenService } from "./Token";
import { Injectable } from "@nestjs/common";
import { userRole } from "../../enums";
import { RevokeTokenReposotry } from "src/DB/repository/RevokeToken.repository";

@Injectable()
export class GenerateTokens {
  constructor(
    private readonly tokenService: TokenService,
    private readonly revokeTokenRepo: RevokeTokenReposotry
  ) {}

 
  Generate_access = async (user: HUserDocument) => {
  
    const accessJti = uuidv4();
    const refreshJti = uuidv4();

    const access_Token = await this.tokenService.createToken({
      payload: { userId: user._id, email: user.email },
      options: {
        secret:
          user.role === userRole.admin
            ? process.env.ACCSESS_TOKENADMIN
            : process.env.ACCSESS_TOKENUSER,
        expiresIn: "1d",
        jwtid: accessJti
      }
    });

    const Refresh_Token = await this.tokenService.createToken({
      payload: { userId: user._id, email: user.email },
      options: {
        secret:
          user.role === userRole.admin
            ? process.env.REFRESCH_TOKENADMIN!
            : process.env.REFRESCH_TOKENUSER!,
        expiresIn: "1y",
        jwtid: refreshJti
      }
    });

    await this.revokeTokenRepo.create({
      userId: user._id,
      TokenId: refreshJti,
      expireAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    });

    return { access_Token, Refresh_Token };
  };


  Generate_Refresh = async (user: HUserDocument) => {
   
    const accessJti = uuidv4();
    const refreshJti = uuidv4();

    const access_Token = await this.tokenService.createToken({
      payload: { userId: user._id, email: user.email },
      options: {
        secret:
          user.role === userRole.admin
            ? process.env.ACCSESS_TOKENADMIN
            : process.env.ACCSESS_TOKENUSER,
        expiresIn: "1d",
        jwtid: accessJti
      }
    });

    const Refresh_Token = await this.tokenService.createToken({
      payload: { userId: user._id, email: user.email },
      options: {
        secret:
          user.role === userRole.admin
            ? process.env.REFRESCH_TOKENADMIN!
            : process.env.REFRESCH_TOKENUSER!,
        expiresIn: "1y",
        jwtid: refreshJti
      }
    });
    
    await this.revokeTokenRepo.create({
      userId: user._id,
      TokenId: refreshJti,
      expireAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    });

    return { access_Token, Refresh_Token };
  };
}
