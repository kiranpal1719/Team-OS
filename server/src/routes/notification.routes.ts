import { Router } from "express";
import { isAuthenticated } from "../middlewares/auth.middleware";
import { Notification } from "../models/notification.model";

const router = Router();

router.use(isAuthenticated);

function getUserId(req: any): string | undefined {
  return req.user?._id || req.user?.id || req.userId;
}

router.get("/", async (req, res, next) => {
  try {
    const userId = getUserId(req);

    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(30);

    res.status(200).json({ notifications });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/read", async (req, res, next) => {
  try {
    const userId = getUserId(req);

    const updated = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId },
      { read: true },
      { new: true }
    );
    res.status(200).json({ notification: updated });
  } catch (err) {
    next(err);
  }
});

export default router;