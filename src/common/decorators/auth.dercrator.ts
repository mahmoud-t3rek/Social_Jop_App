
import { applyDecorators, UseGuards } from '@nestjs/common';
import { AuthoToken, Token } from './Token';

import { TokenType } from '../enums/token.enum';
import { userRole } from '../enums';
import { AuthGuard } from '../guards';
import { AuthorizationGuard } from '../guards/authouraiztion.guard';


export function Auth({typetoken=TokenType.access,role=[userRole.user]}:{typetoken:TokenType,role?:userRole[]}) {
  return applyDecorators(
    Token(typetoken),
    AuthoToken(role),
    UseGuards(AuthGuard, AuthorizationGuard),

    
  );
}
