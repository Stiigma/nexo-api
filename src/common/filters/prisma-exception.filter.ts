import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus } from "@nestjs/common";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import { Response } from "express";

@Catch(PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: PrismaClientKnownRequestError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = "Database error";

    switch (exception.code) {
      case "P2002":
        status = HttpStatus.CONFLICT;
        message = `Unique constraint violation: ${(exception.meta?.target as string[])?.join(", ")}`;
        break;
      case "P2025":
        status = HttpStatus.NOT_FOUND;
        message = "Record not found";
        break;
      case "P2003":
        status = HttpStatus.BAD_REQUEST;
        message = "Foreign key constraint failed";
        break;
      case "P1001":
      case "P1008":
        status = HttpStatus.SERVICE_UNAVAILABLE;
        message = "Database connection failed";
        break;
    }

    response.status(status).json({
      statusCode: status,
      message,
      error: HttpStatus[status],
      code: exception.code,
      timestamp: new Date().toISOString(),
    });
  }
}
