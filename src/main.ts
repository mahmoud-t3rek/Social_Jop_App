import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import helmet from 'helmet';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule,{cors:{
    origin:"*"
  }});

  app.use(helmet());
    app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,        
    forbidNonWhitelisted: true,  
    transform: true,      
    transformOptions: {
      enableImplicitConversion: true,
    },
  })
);
  const port=process.env.PORT ?? 5000
  await app.listen(port).then(()=>{
    console.log(`app Listen in Port ${port}`); 
  })


}
bootstrap(); 
  