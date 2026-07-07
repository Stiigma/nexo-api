import "dotenv/config";
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { apiReference } from "@scalar/nestjs-api-reference";
import cookieParser from "cookie-parser";
import { PrismaExceptionFilter } from "./common/filters/prisma-exception.filter";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  });

  app.use(cookieParser());

  app.setGlobalPrefix("api/v1");
  app.useGlobalFilters(new PrismaExceptionFilter());

  const openApiConfig = new DocumentBuilder()
    .setTitle("Nexo API")
    .setDescription("Nexo v1 internal operations API.")
    .setVersion("1.0")
    .addBearerAuth()
    .addCookieAuth("nexo_access_token")
    .build();

  const document = SwaggerModule.createDocument(app, openApiConfig);

  app.use(
    "/api/v1/docs",
    apiReference({
      spec: { content: document },
    }),
  );

  const port = Number(process.env.PORT ?? "3000");
  await app.listen(port);
}

void bootstrap();
