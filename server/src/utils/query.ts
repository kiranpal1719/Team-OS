import { Types } from "mongoose";
import { BadRequestError } from "./AppError";

// aggregate() me Mongoose khud string ko ObjectId nahi banata, isliye ye helper
export const toObjectId = (id: string, label = "id") => {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new BadRequestError(`Invalid ${label}`);
  return new Types.ObjectId(id);
};

// Search text ko regex me daalne se pehle special characters escape karo
export const escapeRegex = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const paginationMeta = (total: number, page: number, limit: number) => ({
  total,
  page,
  limit,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});