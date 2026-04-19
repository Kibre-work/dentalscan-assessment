"use client";

import { useEffect, useRef, useState } from "react";

interface Message {
  id: string;
  content: string;
  sender: string;
  createdAt: string;
  pending?: boolean;
  failed?: boolean;
}

interface Props {
  patientId: string;
  currentSender: "patient" | "dentist";
  isOpen: boolean;
  onClose: () => void;
}

export default function MessageSidebar({ patientId, currentSender, isOpen, onClose }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft]       = useState("");
  const [loading, setLoading]   = useState(false);
  const bottomRef               = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    fetch(`/api/messaging?patientId=${patientId}`)
      .then(res => res.json())
      .then(data => setMessages(data.messages ?? []))
      .catch(console.error);
  }, [isOpen, patientId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!draft.trim() || loading) return;

    const content = draft.trim();
    setDraft("");

    const tempId = `temp-${Date.now()}`;
    const optimistic: Message = {
      id: tempId,
      content,
      sender: currentSender,
      createdAt: new Date().toISOString(),
      pending: true,
    };
    setMessages(prev => [...prev, optimistic]);

    try {
      setLoading(true);
      const res = await fetch("/api/messaging", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId, content, sender: currentSender }),
      });

      const data = await res.json();

      setMessages(prev => prev.map(m =>
        m.id === tempId ? { ...data.message, pending: false } : m
      ));
    } catch {
      setMessages(prev => prev.map(m =>
        m.id === tempId ? { ...m, pending: false, failed: true } : m
      ));
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = (msg: Message) => {
    setMessages(prev => prev.filter(m => m.id !== msg.id));
    setDraft(msg.content);
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      )}

      <aside className={`
        fixed top-0 right-0 h-full w-full max-w-sm bg-white z-50
        flex flex-col shadow-2xl transition-transform duration-300
        ${isOpen ? "translate-x-0" : "translate-x-full"}
      `}>

        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Message your clinic</h2>
            <p className="text-xs text-gray-400 mt-0.5">Replies within a few hours</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded">
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {messages.length === 0 ? (
            <p className="text-gray-400 text-sm text-center mt-12">
              No messages yet. Ask your dentist anything!
            </p>
          ) : (
            messages.map(msg => {
              const isMine = msg.sender === currentSender;
              return (
                <div key={msg.id} className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}>
                  <div className={`
                    max-w-[80%] rounded-2xl px-3 py-2 text-sm
                    ${isMine ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800"}
                    ${msg.pending ? "opacity-60" : ""}
                    ${msg.failed ? "!bg-red-50 border border-red-200 !text-red-700" : ""}
                  `}>
                    {msg.content}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5 px-1">
                    {msg.pending && <span className="text-[10px] text-gray-400">Sending…</span>}
                    {msg.failed && (
                      <>
                        <span className="text-[10px] text-red-500">Failed</span>
                        <button onClick={() => handleRetry(msg)} className="text-[10px] text-blue-600 underline ml-1">
                          Retry
                        </button>
                      </>
                    )}
                    {!msg.pending && !msg.failed && (
                      <span className="text-[10px] text-gray-300">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-gray-100 px-3 py-3 bg-gray-50">
          <div className="flex items-end gap-2">
            <textarea
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Type a message… (Enter to send)"
              rows={2}
              className="flex-1 resize-none rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleSend}
              disabled={!draft.trim() || loading}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                draft.trim() && !loading
                  ? "bg-blue-600 hover:bg-blue-700 text-white"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              ➤
            </button>
          </div>
          <p className="text-[10px] text-gray-400 mt-1 text-center">Shift + Enter for new line</p>
        </div>
      </aside>
    </>
  );
}