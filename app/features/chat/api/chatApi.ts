import { apiClient } from "@/app/lib/api/client";
import type { Result } from "@/app/lib/api/result";

// ─── Request / Response types (matching backend /api/v1/chat) ────────────────

export interface SendMessageRequest {
  sessionId: string;
  message: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
}

export interface SendMessageResponse {
  type: "AI" | "HumanOnline" | "LeftMessage";
  answer?: string;
  chatRoomId?: string;
  messageId?: string;
}

export interface ChatHistoryMessage {
  id: string;
  role: "User" | "Bot" | "Admin";
  content: string;
  senderAdminId?: string;
  createdAt: string;
}

export interface ChatHistoryResponse {
  sessionId: string;
  status: "None" | "BotHandling" | "HumanHandoff" | "Closed";
  handoffType: null | "Firebase" | "Pending";
  firebaseChatRoomId?: string;
  pendingMessageId?: string;
  messages: ChatHistoryMessage[];
}

export interface NotificationResponse {
  pendingId: string;
  reply: string;
  repliedAt: string;
  status: "Replied" | "Closed";
}

export const chatApi = {
  /** Gửi message qua pipeline AI + human routing */
  sendMessage: (payload: SendMessageRequest): Promise<Result<SendMessageResponse>> =>
    apiClient.post<SendMessageResponse>("/v1/chat/message", payload),

  /** Khôi phục session sau khi refresh trang */
  getHistory: (sessionId: string): Promise<Result<ChatHistoryResponse>> =>
    apiClient.get<ChatHistoryResponse>("/v1/chat/history", {
      params: { sessionId },
    }),

  /** Yêu cầu kết nối trực tiếp với nhân viên */
  requestHuman: (payload: SendMessageRequest): Promise<Result<SendMessageResponse>> =>
    apiClient.post<SendMessageResponse>("/v1/chat/request-human", payload),

  /** Poll xem admin đã reply cho LeftMessage chưa */
  getNotification: (sessionId: string): Promise<Result<NotificationResponse | null>> =>
    apiClient.get<NotificationResponse | null>("/v1/chat/notifications", {
      params: { sessionId },
    }),
};
