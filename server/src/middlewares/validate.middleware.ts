import { RequestHandler } from "express";
import { ZodSchema } from "zod";

export const validate =
  (schema: ZodSchema, source: "body" | "query" | "params" = "body"): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) return next(result.error); // errorHandler ZodError sambhal lega
    // cleaned data (trim, lowercase, extra fields hata hue) wapas rakh do
    (req as any)[source] = result.data;
    next();
  };