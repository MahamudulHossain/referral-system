import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/appError";

export function errorHandler(
    err: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): Response {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
    }

    console.error(err);

    return res.status(500).json({
        success: false,
        message: "Internal Server Error",
    });
}