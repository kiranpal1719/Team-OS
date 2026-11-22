import { IMember } from "../models/member.model";
import { IUser } from "../models/user.model";

declare global {
  namespace Express {
    interface Request {
      user?: IUser;
      member?: IMember;
    }
  }
}