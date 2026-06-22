import { AuthGuard } from "@/app/components/organisms/AuthGuard";
import { LiveChatPage } from "@/app/features/admin-chat/components/LiveChatPage";

export default function ChatPage() {
  return (
    <AuthGuard>
      <LiveChatPage />
    </AuthGuard>
  );
}
