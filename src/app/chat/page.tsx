"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { MessageCircle } from "lucide-react";
import { ReportDialog } from "@/components/report-dialog";

interface MessageItem {
  _id: string;
  senderId: string;
  receiverId: string;
  jobId: string;
  text: string;
  createdAt: string;
}

export default function ChatPage() {
  const router = useRouter();
  const [jobId, setJobId] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [userId, setUserId] = useState("");
  const [receiverId, setReceiverId] = useState("");
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [messageText, setMessageText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentUserRole, setCurrentUserRole] = useState<"user" | "employer" | null>(null);

  const loadMessages = async () => {
    if (!jobId || !userId || !receiverId) return;
    try {
      const res = await fetch(`/api/messages?jobId=${encodeURIComponent(jobId)}&userId=${encodeURIComponent(userId)}&receiverId=${encodeURIComponent(receiverId)}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Cannot load messages");
      }
      const data = await res.json();
      setMessages(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const loadJobTitle = async (jobIdValue: string) => {
    try {
      const res = await fetch(`/api/jobs`, { cache: "no-store" });
      if (!res.ok) return;
      const jobs = await res.json();
      const job = Array.isArray(jobs) ? jobs.find((j: any) => String(j._id) === String(jobIdValue)) : undefined;
      if (job?.title) {
        setJobTitle(job.title);
      }
    } catch {
      // ignore, just use fallback to id
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const jid = params.get("jobId") ?? "";
    setJobId(jid);
    setUserId(params.get("userId") ?? "");
    setReceiverId(params.get("receiverId") ?? "");

    // Determine current user role
    const role = localStorage.getItem("role");
    setCurrentUserRole(role === "employer" ? "employer" : "user");

    if (jid) {
      loadJobTitle(jid);
    }
  }, []);

  useEffect(() => {
    if (!jobId || !userId || !receiverId) return;
    loadMessages();
    const interval = setInterval(loadMessages, 5000);
    return () => clearInterval(interval);
  }, [jobId, userId, receiverId]);

  const currentUserId = currentUserRole === "employer" ? receiverId : userId;
  const currentReceiverId = currentUserRole === "employer" ? userId : receiverId;

  const sendMessage = async () => {
    if (!jobId || !userId || !receiverId || !messageText.trim()) return;

    setIsLoading(true);
    try {
      const res = await fetch(`/api/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderId: currentUserId, receiverId: currentReceiverId, jobId, text: messageText.trim() }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to send message");
      }

      setMessageText("");
      await loadMessages();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  };

  const refresh = () => loadMessages();

  if (!jobId || !userId || !receiverId) {
    return (
      <div className="container mx-auto py-20 text-center">
        <h1 className="text-2xl font-bold">Chat params missing</h1>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-6 md:py-8 h-screen flex flex-col">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
        <h1 className="text-2xl md:text-3xl font-headline font-bold tracking-tight">{jobTitle ? `Chat: ${jobTitle}` : `Chat (Job ${jobId})`}</h1>
        <div className="flex gap-2">
          <ReportDialog 
            reportedType={currentUserRole === 'employer' ? 'user' : 'employer'} 
            reportedId={receiverId} 
          />
          <Button onClick={() => router.back()} size="sm" className="border border-gray-600 text-gray-300 hover:bg-gray-800/50 transition-all duration-200">Back</Button>
        </div>
      </div>

      {error ? <p className="text-sm text-red-400 mb-3 bg-red-500/10 border border-red-500/30 rounded-lg p-3">{error}</p> : null}

      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-black/20 rounded-lg border border-white/5 mb-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 space-y-2">
            <MessageCircle className="w-12 h-12 text-gray-600" />
            <p className="text-center text-sm text-gray-400">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => {
            // Determine if this message is from the current user via computed user ID
            const isMine = msg.senderId === currentUserId;

            return (
              <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-200`}>
                <div
                  className={`max-w-xs px-4 py-2.5 rounded-xl shadow-sm text-sm break-words ${
                    isMine
                      ? 'bg-purple-600 text-white rounded-br-none'
                      : 'bg-gray-800/50 text-gray-200 border border-gray-700/50 rounded-bl-none'
                  }`}
                >
                  <p className="break-words">{msg.text}</p>
                  <p className={`text-xs mt-1 ${isMine ? 'text-purple-200' : 'text-gray-400'} opacity-80`}>
                    {new Date(msg.createdAt).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="sticky bottom-0 p-4 md:p-6 border-t border-white/10 bg-black/40 backdrop-blur-xl rounded-lg">
        <div className="flex gap-3 items-end">
          <Textarea
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            className="rounded-lg px-4 py-2.5 bg-gray-900 border border-gray-700 text-white placeholder:text-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 resize-none flex-1"
            placeholder="Type a message..."
            rows={1}
          />
          <Button 
            onClick={sendMessage} 
            disabled={isLoading || !messageText.trim()}
            className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg px-6 transition-all duration-200 active:scale-95"
          >
            {isLoading ? '...' : 'Send'}
          </Button>
        </div>
      </div>
    </div>
  );
}
