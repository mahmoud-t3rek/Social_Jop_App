import { ConfigurableModuleBuilder, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import ConnectionDB from './DB/connection/DBConnection';
import { AuthModule } from './module/Auth/Auth.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { UserModule } from './module/User';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { GraphModule } from './module/GraphQl/graph.module';
import { AdminModule } from './module/Admin';
@Module({
  imports:[
     GraphQLModule.forRoot<ApolloDriverConfig>({
    driver: ApolloDriver,
    autoSchemaFile: true,
    playground: true,
  }),ConfigModule.forRoot({
    envFilePath:"./config/.env",
    isGlobal:true,
  }),  ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000,
          limit: 5,
        },
      ],
    }),
ConnectionDB(),
AuthModule,
UserModule,
GraphModule,
AdminModule
],
  controllers: [AppController],
  providers: [AppService,
    { provide: APP_GUARD,
      useClass: ThrottlerGuard
    }
  ],
})
export class AppModule {}
 