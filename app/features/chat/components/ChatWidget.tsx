"use client";

import { useState, useRef, useEffect, useCallback, useId } from "react";
import { chatApi } from "../api/chatApi";
import { useFirebaseChat } from "../hooks/useFirebaseChat";
import type { ChatMessage, ChatMode, ChatWidgetConfig } from "../types/chat";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const SESSION_KEY = "cnk_admin_chat_session";

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "";
  const stored = localStorage.getItem(SESSION_KEY);
  if (stored) return stored;
  const id = `session_${Date.now()}_${crypto.randomUUID()}`;
  localStorage.setItem(SESSION_KEY, id);
  return id;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TypingBubble() {
  return (
    <div className="flex gap-1.5 items-center px-3 py-2.5 bg-white border border-gray-200 rounded-tl-sm rounded-tr-2xl rounded-br-2xl rounded-bl-2xl w-14">
      {[0, 200, 400].map((delay) => (
        <span
          key={delay}
          className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.senderType === "User";
  const isSystem = message.senderType === "System";
  const isAdmin = message.senderType === "Admin";

  if (isSystem) {
    return (
      <div className="self-center">
        <div className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 text-center">
          {message.messageText}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex gap-1.5 max-w-[88%] ${isUser ? "self-end flex-row-reverse" : "self-start"}`}>
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0 self-end
          ${isUser ? "bg-[#185FA5] text-white" : isAdmin ? "bg-[#085041] text-white" : "bg-[#E6F1FB] text-[#0C447C]"}`}
      >
        {isUser ? "B" : isAdmin ? "A" : "AI"}
      </div>
      <div
        className={`px-3 py-1.5 text-[11px] leading-relaxed rounded-xl
          ${isUser
            ? "bg-[#185FA5] text-white rounded-tr-sm"
            : isAdmin
              ? "bg-[#085041] text-white rounded-tl-sm"
              : "bg-white border border-gray-200 text-gray-900 rounded-tl-sm"
          }`}
      >
        {message.messageText}
      </div>
    </div>
  );
}

const MODE_BANNER: Record<string, { text: string; cls: string } | undefined> = {
  Human: { text: "Đã kết nối với nhân viên hỗ trợ", cls: "bg-green-50 text-green-700 border-green-200" },
  Waiting: { text: "Đang chờ nhân viên hỗ trợ tiếp nhận…", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  Offline: { text: "Nhân viên offline. Tin nhắn của bạn đã được ghi lại.", cls: "bg-gray-50 text-gray-600 border-gray-200" },
};

const STATUS_CONFIG: Record<ChatMode, { dot: string; text: string }> = {
  AI:      { dot: "bg-[#9FE1CB]",                 text: "AI đang trực tuyến" },
  Human:   { dot: "bg-green-400",                  text: "Nhân viên đang hỗ trợ" },
  Waiting: { dot: "bg-amber-400 animate-pulse",    text: "Đang chờ nhân viên…" },
  Offline: { dot: "bg-gray-400",                   text: "Offline" },
};

// ─── Main Widget ──────────────────────────────────────────────────────────────

export function ChatWidget({ config }: { config?: ChatWidgetConfig }) {
  const inputId = useId();
  const [isOpen, setIsOpen]         = useState(false);
  const [messages, setMessages]     = useState<ChatMessage[]>([]);
  const [input, setInput]           = useState("");
  const [isSending, setIsSending]   = useState(false);
  const [isTyping, setIsTyping]     = useState(false);
  const [mode, setMode]             = useState<ChatMode>("AI");
  const [unreadCount, setUnreadCount] = useState(0);
  const [firebaseRoomId, setFirebaseRoomId] = useState<string | null>(null);

  const sessionIdRef = useRef(getOrCreateSessionId());
  // history for AI context window
  const historyRef = useRef<Array<{ role: "user" | "assistant"; content: string }>>([]);
  const msgListRef = useRef<HTMLDivElement>(null);
  const shownIds   = useRef(new Set<string>());

  // ─── Firebase listener (Human mode only) ──────────────────────────────────
  const handleFirebaseMessage = useCallback((msg: ChatMessage) => {
    if (shownIds.current.has(msg.id)) return;
    shownIds.current.add(msg.id);
    setMessages((prev) => [...prev, msg]);
    if (!isOpen) setUnreadCount((c) => c + 1);
  }, [isOpen]);

  const { pushMessage } = useFirebaseChat({
    roomId: firebaseRoomId,
    enabled: mode === "Human",
    onMessage: handleFirebaseMessage,
  });

  // ─── Auto-scroll ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (msgListRef.current) msgListRef.current.scrollTop = msgListRef.current.scrollHeight;
  }, [messages, isTyping]);

  useEffect(() => { if (isOpen) setUnreadCount(0); }, [isOpen]);

  // ─── Greeting ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const greeting: ChatMessage = {
      id: "greeting",
      senderType: "AI",
      senderId: "system",
      messageText: config?.userName
        ? `Xin chào ${config.userName}! Tôi là trợ lý AI. Tôi có thể giúp gì cho bạn?`
        : "Xin chào! Tôi là trợ lý AI của CLB Côn Nhị Khúc Hà Đông. Hỏi về lịch tập, học phí, hoặc đăng ký nhé!",
      messageType: "text",
      createdAt: Date.now(),
    };
    shownIds.current.add("greeting");
    setMessages([greeting]);
  }, [config?.userName]);

  // ─── Append helpers ───────────────────────────────────────────────────────
  const appendSystem = useCallback((text: string) => {
    const msg: ChatMessage = {
      id: `sys_${Date.now()}`,
      senderType: "System",
      messageText: text,
      messageType: "system",
      createdAt: Date.now(),
    };
    shownIds.current.add(msg.id);
    setMessages((prev) => [...prev, msg]);
  }, []);

  // ─── Send message ─────────────────────────────────────────────────────────
  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || isSending) return;

    setInput("");
    setIsSending(true);

    const userMsg: ChatMessage = {
      id: `local_${Date.now()}`,
      senderType: "User",
      messageText: text,
      messageType: "text",
      createdAt: Date.now(),
    };
    shownIds.current.add(userMsg.id);
    setMessages((prev) => [...prev, userMsg]);

    // Human mode → push directly to Firebase
    if (mode === "Human" && firebaseRoomId) {
      await pushMessage(text, sessionIdRef.current, "User");
      historyRef.current.push({ role: "user", content: text });
      setIsSending(false);
      return;
    }

    // AI / LeftMessage mode → call backend
    setIsTyping(true);

    const result = await chatApi.sendMessage({
      sessionId: sessionIdRef.current,
      message: text,
      history: historyRef.current,
    });

    setIsTyping(false);
    setIsSending(false);

    if (!result.isSuccess) {
      appendSystem("Xin lỗi, gặp sự cố kỹ thuật. Vui lòng thử lại.");
      return;
    }

    const resp = result.data;
    historyRef.current.push({ role: "user", content: text });

    if (resp.type === "AI" && resp.answer) {
      historyRef.current.push({ role: "assistant", content: resp.answer });
      const aiMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        senderType: "AI",
        messageText: resp.answer,
        messageType: "text",
        createdAt: Date.now(),
      };
      shownIds.current.add(aiMsg.id);
      setMessages((prev) => [...prev, aiMsg]);
    } else if (resp.type === "HumanOnline" && resp.chatRoomId) {
      setFirebaseRoomId(resp.chatRoomId);
      setMode("Human");
      appendSystem("Đã kết nối với nhân viên hỗ trợ. Bạn có thể nhắn tin trực tiếp.");
    } else if (resp.type === "LeftMessage") {
      setMode("Offline");
      appendSystem("Tất cả nhân viên đang offline. Tin nhắn của bạn đã được ghi lại — chúng tôi sẽ phản hồi sớm nhất.");
    }
  }, [input, isSending, mode, firebaseRoomId, pushMessage, appendSystem]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const banner = MODE_BANNER[mode];
  const { dot, text: statusText } = STATUS_CONFIG[mode];

  return (
    <div className="fixed bottom-4 right-4 flex flex-col items-end gap-2.5 z-[900]">
      {/* Chat window */}
      <div
        className={`w-80 bg-white border border-gray-300 rounded-2xl overflow-hidden shadow-2xl
          origin-bottom-right transition-all duration-200
          ${isOpen ? "scale-100 opacity-100 pointer-events-auto" : "scale-90 opacity-0 pointer-events-none"}`}
      >
        {/* Header */}
        <div className="px-3.5 py-3 bg-[#185FA5] flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
            <ChatIcon className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold text-white">CLB Côn Nhị Khúc</div>
            <div className="text-[10px] text-white/80 flex items-center gap-1 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
              {statusText}
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="text-white/75 hover:text-white text-xl leading-none p-0.5" aria-label="Đóng">×</button>
        </div>

        {/* Mode banner */}
        {banner && (
          <div className={`text-[10px] font-medium text-center px-3 py-1.5 border-b ${banner.cls}`}>
            {banner.text}
          </div>
        )}

        {/* Messages */}
        <div ref={msgListRef} className="h-52 overflow-y-auto px-3 py-3 flex flex-col gap-2 bg-gray-50/80">
          {messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)}
          {isTyping && (
            <div className="flex gap-1.5 self-start">
              <div className="w-6 h-6 rounded-full bg-[#E6F1FB] flex items-center justify-center text-[9px] font-bold text-[#0C447C] flex-shrink-0 self-end">AI</div>
              <TypingBubble />
            </div>
          )}
        </div>

        {/* Input */}
        <div className="flex items-center gap-2 px-3 py-2.5 border-t border-gray-200 bg-white">
          <input
            id={inputId}
            className="flex-1 border border-gray-300 rounded-lg px-2.5 py-1.5 text-[11px] bg-white text-gray-900 outline-none focus:border-[#185FA5] font-[inherit]"
            placeholder={mode === "Human" ? "Nhắn tin cho nhân viên…" : mode === "Waiting" ? "Chờ nhân viên tiếp nhận…" : mode === "Offline" ? "Đã ghi nhận tin nhắn…" : "Nhập tin nhắn…"}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSending || mode === "Waiting" || mode === "Offline"}
          />
          <button
            onClick={sendMessage}
            disabled={isSending || !input.trim() || mode === "Waiting" || mode === "Offline"}
            className="w-8 h-8 bg-[#185FA5] border-0 rounded-lg flex items-center justify-center flex-shrink-0 cursor-pointer hover:bg-[#0C447C] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            aria-label="Gửi"
          >
            <SendIcon className="w-3.5 h-3.5 text-white" />
          </button>
        </div>

        <div className="text-center text-[10px] text-gray-400 py-1.5 bg-white border-t border-gray-100">
          Powered by AI · CLB Côn Nhị Khúc Hà Đông
        </div>
      </div>

      {/* Bubble button */}
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="w-14 h-14 bg-[#185FA5] rounded-full flex items-center justify-center border-0 cursor-pointer hover:scale-105 transition-transform relative shadow-lg"
        aria-label={isOpen ? "Đóng chat" : "Mở chat"}
      >
        <ChatIcon className="w-6 h-6 text-white" />
        {unreadCount > 0 && !isOpen && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold border-2 border-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}

function ChatIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
    </svg>
  );
}

function SendIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}
