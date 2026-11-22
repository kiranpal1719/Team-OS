import { Types } from "mongoose";
import { Permission, hasPermission } from "../constants/roles";
import { Member } from "../models/member.model";
import { BadRequestError, ForbiddenError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";

// Use: workspaceAccess()                  -> sirf member hona kaafi hai
//      workspaceAccess("PROJECT_CREATE")  -> member + ye permission bhi chahiye
export const workspaceAccess = (permission?: Permission) =>
  asyncHandler(async (req, _res, next) => {
    const { workspaceId } = req.params;

    if (!Types.ObjectId.isValid(workspaceId)) {
      throw new BadRequestError("Invalid workspace id");
    }

    const member = await Member.findOne({
      user: req.user!._id,
      workspace: workspaceId,
    });
    if (!member) throw new ForbiddenError("Tum is workspace ke member nahi ho");

    if (permission && !hasPermission(member.role, permission)) {
      throw new ForbiddenError();
    }

    req.member = member; // aage controller me role yahi se milega
    next();
  });