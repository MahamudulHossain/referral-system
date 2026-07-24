import { ZodType } from "zod";
import { Request, Response, NextFunction } from "express";

export const validate =
    (schema: ZodType) =>
        (req: Request, res: Response, next: NextFunction): void => {
            const result = schema.safeParse(req.body);

            if (!result.success) {
                return next(result.error);
            }

            req.body = result.data;
            next();
        };