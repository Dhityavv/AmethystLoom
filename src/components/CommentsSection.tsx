"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageSquare, Reply, Trash2, Send, ShieldCheck } from "lucide-react";
import type { CommentNode, PublicComment } from "@/types/database";
import { buildCommentTree } from "@/lib/comments-tree";
import { TurnstileWidget } from "./TurnstileWidget";

interface CommentsSectionProps {
  creationId: string;
  creationAuthorId: string;
  initialComments: PublicComment[];
  currentUserId: string | null;
  currentUserRole: string | null;
}

const GUEST_NAME_KEY = "amethystloom_guest_name";

export function CommentsSection({
  creationId,
  creationAuthorId,
  initialComments,
  currentUserId,
  currentUserRole,
}: CommentsSectionProps) {
  const [comments, setComments] = useState<PublicComment[]>(initialComments);
  const [guestName, setGuestName] = useState("");
  const [body, setBody] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [parentId, setParentId] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetSignal, setResetSignal] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem(GUEST_NAME_KEY);
    if (saved) setGuestName(saved);
  }, []);

  const handleTurnstileVerify = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const canModerate =
    currentUserId === creationAuthorId || currentUserRole === "admin";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!currentUserId && guestName.trim().length < 2) {
      setError("Please enter a nickname (at least 2 characters).");
      return;
    }
    if (!turnstileToken) {
      setError("Please complete the anti-spam verification.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creationId,
          parentId,
          guestName: currentUserId ? undefined : guestName.trim(),
          body: body.trim(),
          honeypot,
          turnstileToken,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to post comment.");
        setResetSignal((s) => s + 1);
        return;
      }

      if (!currentUserId && guestName.trim()) {
        window.localStorage.setItem(GUEST_NAME_KEY, guestName.trim());
      }

      if (data.comment) {
        setComments((prev) => [...prev, data.comment]);
      }
      setBody("");
      setParentId(null);
      setResetSignal((s) => s + 1);
    } catch {
      setError("Network error while posting comment.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(commentId: string) {
    const res = await fetch(`/api/comments/${commentId}`, { method: "DELETE" });
    if (res.ok) {
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    }
  }

  const tree = buildCommentTree(comments);

  function renderNode(node: CommentNode, depth = 0) {
    const isCreator = node.author_user_id === creationAuthorId;
    const isAdmin = node.author_role === "admin";
    const displayName =
      node.author_display_name || node.guest_name || "Anonymous";

    return (
      <div
        key={node.id}
        className={depth > 0 ? "ml-5 border-l border-[#27203f] pl-4 sm:ml-8" : ""}
      >
        <div className="rounded-xl border border-[#27203f] bg-[#141122] p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-100">
                {displayName}
              </span>
              {isCreator && (
                <span className="inline-flex items-center gap-1 rounded bg-purple-500/20 px-2 py-0.5 text-[11px] font-semibold text-purple-300">
                  <ShieldCheck className="h-3 w-3" />
                  Creator
                </span>
              )}
              {isAdmin && !isCreator && (
                <span className="inline-flex items-center gap-1 rounded bg-cyan-500/20 px-2 py-0.5 text-[11px] font-semibold text-cyan-300">
                  <ShieldCheck className="h-3 w-3" />
                  Admin
                </span>
              )}
              <span className="text-xs text-slate-500">
                {new Date(node.created_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {depth < 2 && (
                <button
                  type="button"
                  onClick={() => setParentId(node.id)}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 transition hover:text-purple-300"
                >
                  <Reply className="h-3.5 w-3.5" />
                  Reply
                </button>
              )}
              {canModerate && (
                <button
                  type="button"
                  onClick={() => handleDelete(node.id)}
                  aria-label="Delete comment"
                  className="inline-flex items-center gap-1 text-xs text-rose-400 transition hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
            {node.body}
          </p>
        </div>

        {node.replies.length > 0 && (
          <div className="mt-3 space-y-3">
            {node.replies.map((reply) => renderNode(reply, depth + 1))}
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-purple-400" />
        <h2 className="text-xl font-bold text-slate-50">
          Comments ({comments.length})
        </h2>
        <span className="rounded-full bg-[#1c1730] px-2.5 py-0.5 text-xs text-slate-400">
          No login required
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-[#27203f] bg-[#141122] p-5"
      >
        {parentId && (
          <div className="flex items-center justify-between rounded-lg bg-[#1c1730] px-3 py-2 text-xs text-purple-300">
            <span>Replying to a comment</span>
            <button
              type="button"
              onClick={() => setParentId(null)}
              className="text-slate-400 hover:text-white"
            >
              Cancel reply
            </button>
          </div>
        )}

        {!currentUserId && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Nickname *
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={32}
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Steve"
              className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-500 focus:outline-none sm:max-w-xs"
            />
          </div>
        )}

        {/* Hidden honeypot field */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Comment *
          </label>
          <textarea
            required
            rows={3}
            maxLength={1000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share your feedback, bug reports, or thoughts..."
            className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-500 focus:outline-none"
          />
        </div>

        <TurnstileWidget
          onVerify={handleTurnstileVerify}
          resetSignal={resetSignal}
        />

        {error && (
          <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">
            {body.length}/1000 characters
          </span>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#9d4edd] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#a855f7] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Posting..." : "Post Comment"}
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {tree.length > 0 ? (
          tree.map((node) => renderNode(node, 0))
        ) : (
          <p className="py-6 text-center text-sm text-slate-500">
            No comments yet. Be the first to share your thoughts!
          </p>
        )}
      </div>
    </section>
  );
}
