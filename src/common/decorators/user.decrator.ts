import {
  registerDecorator,
  ValidationOptions,
} from 'class-validator';
import { ValidatorConstraint, ValidatorConstraintInterface, ValidationArguments } from 'class-validator';

@ValidatorConstraint({ name: 'matchfeilds', async: false })
export class matchFeilds implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
   return value===args.object['password']
  }

  defaultMessage(args: ValidationArguments) {
    return `${args.property} not match with ${args.constraints[0 ]}`;
  }
}
export function IsMatchFeilds(constraints:string[],validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints,
      validator: matchFeilds,
    });
  }
}

import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserRequest } from '../interfaces';

export const UserDecrator = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<UserRequest>();
    return request;
  },
);
export function IsAdult(minAge: number, validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: "isAdult",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (!value) return false;
          const birthDate = new Date(value);
          const today = new Date();
          let age = today.getFullYear() - birthDate.getFullYear();
          const m = today.getMonth() - birthDate.getMonth();
          if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
          }
          return age >= minAge;
        },
        defaultMessage(args: ValidationArguments) {
          return `Age must be at least ${minAge} years`;
        },
      },
    });
  };
}