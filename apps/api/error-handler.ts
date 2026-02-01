import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';


export class PageLimitExceededError extends Error {
    constructor() {
        super('Page limit exceeded');
    }
}


@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Internal server error';
        let errorCode = 'INTERNAL_ERROR';

        /**
         * 1️⃣ HttpExceptions (your current ones)
         */
        if (exception instanceof HttpException) {
            status = exception.getStatus();
            const res = exception.getResponse();

            message =
                typeof res === 'string'
                    ? res
                    : (res as any).message ?? message;

            errorCode = (res as any)?.errorCode ?? exception.name;
        }

        /**
         * 2️⃣ Prisma errors (HUGE win)
         */
        else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
            status = HttpStatus.BAD_REQUEST;

            switch (exception.code) {
                case 'P2002':
                    message = 'Duplicate record';
                    errorCode = 'DUPLICATE_RESOURCE';
                    break;
                case 'P2025':
                    message = 'Record not found';
                    errorCode = 'NOT_FOUND';
                    status = HttpStatus.NOT_FOUND;
                    break;
                default:
                    message = 'Database error';
                    errorCode = 'DATABASE_ERROR';
            }
        }
        
        else if (exception instanceof PageLimitExceededError) {
            status = HttpStatus.FORBIDDEN;
            message = exception.message;
            errorCode = 'PAGE_LIMIT_EXCEEDED';
        }


        /**
         * 3️⃣ Fallback (unknown runtime errors)
         */
        else if (exception instanceof Error) {
            message = exception.message;
            errorCode = 'UNHANDLED_ERROR';
        }

        response.status(status).json({
            statusCode: status,
            errorCode,
            message,
            timestamp: new Date().toISOString(),
            path: request.url,
        });
    }
}
