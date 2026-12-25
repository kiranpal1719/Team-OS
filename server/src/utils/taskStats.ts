import { TASK_PRIORITY, TASK_STATUS } from "../constants/task";
import { Task } from "../models/task.model";

type Bucket = { _id: string; count: number };

const countOf = (arr: { n: number }[]) => arr[0]?.n ?? 0;

const toMap = (buckets: Bucket[], keys: readonly string[]) =>
  Object.fromEntries(
    keys.map((key) => [key, buckets.find((b) => b._id === key)?.count ?? 0])
  );

// $facet: ek hi query me kai alag-alag counts
export async function getTaskStats(match: Record<string, unknown>) {
  const now = new Date();
  now.setUTCHours(0, 0, 0, 0);

  const [facet] = await Task.aggregate([
    { $match: match },
    {
      $facet: {
        total: [{ $count: "n" }],
        completed: [{ $match: { status: "DONE" } }, { $count: "n" }],
        overdue: [
          { $match: { dueDate: { $lt: now }, status: { $ne: "DONE" } } },
          { $count: "n" },
        ],
        byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: "$priority", count: { $sum: 1 } } }],
      },
    },
  ]);

  return {
    total: countOf(facet.total),
    completed: countOf(facet.completed),
    overdue: countOf(facet.overdue),
    byStatus: toMap(facet.byStatus, TASK_STATUS),
    byPriority: toMap(facet.byPriority, TASK_PRIORITY),
  };
}