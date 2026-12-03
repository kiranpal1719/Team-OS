import { useState, type FormEvent } from "react";
import { useAddComment, useTaskComments } from "../hooks/useComments";
import { getErrorMessage } from "../lib/api";
import type { Task } from "../types";
import Button from "./ui/Button";

type Props = {
  workspaceId: string;
  task: Task | null;
  onClose: () => void;
};

export default function TaskCommentsDrawer({ workspaceId, task, onClose }: Props) {
  const taskId = task?.id ?? null;
  const commentsQuery = useTaskComments(workspaceId, taskId);
  const addComment = useAddComment(workspaceId, taskId);
  const [body, setBody] = useState("");

  if (!task) return null;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed) return;

    addComment.mutate(trimmed, {
      onSuccess: () => {
        setBody("");
        window.dispatchEvent(
          new CustomEvent("sprintnest:comment-added", {
            detail: {
              id: `${Date.now()}`,
              taskTitle: task.title,
              body: trimmed,
              createdAt: new Date().toISOString(),
            },
          })
        );
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]">
      <div className="flex h-dvh w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
              Task Comments
            </p>
            <h3 className="mt-0.5 truncate text-base font-bold text-slate-900">{task.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comments"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {commentsQuery.isLoading && (
            <p className="text-xs text-slate-500">Comments load ho rahe hain...</p>
          )}
          {commentsQuery.isError && (
            <p className="text-xs text-red-600">{getErrorMessage(commentsQuery.error)}</p>
          )}
          {commentsQuery.data && commentsQuery.data.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
              Abhi koi comment nahi hai. Pehla note likho!
            </p>
          )}

          {commentsQuery.data?.map((comment) => (
            <div
              key={comment.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800">{comment.authorName}</span>
                <span className="text-[11px] text-slate-400">
                  {new Date(comment.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {comment.body}
              </p>
            </div>
          ))}
        </div>

        <form onSubmit={onSubmit} className="space-y-2.5 border-t border-slate-200 bg-slate-50/50 p-4">
          <textarea
            rows={2}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Comment likho..."
            className="w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          />
          {addComment.isError && (
            <p className="text-xs font-medium text-red-600">
              {getErrorMessage(addComment.error)}
            </p>
          )}
          <div className="flex justify-end">
            <Button type="submit" loading={addComment.isPending} disabled={!body.trim()}>
              Post Comment
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}