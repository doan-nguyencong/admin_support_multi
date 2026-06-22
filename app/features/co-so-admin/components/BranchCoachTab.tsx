"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { UserPlus, Trash2, Users } from "lucide-react";
import { Button, Alert, Spinner } from "@/app/components";
import {
  getAvailableCoaches,
  assignCoach,
  removeCoach,
  updateCoachTitle,
  type BranchCoachSummary,
  type CoachOption,
} from "../api/branchAdminApi";
import { isOk } from "@/app/lib/api/result";

const TITLE_LABELS: Record<string, string> = {
  HeadCoach: "HLV Trưởng",
  AssistantCoach: "HLV Phụ trách",
};

interface Props {
  branchId: string;
  assignedCoaches: BranchCoachSummary[];
  onRefresh: () => Promise<void>;
}

export function BranchCoachTab({ branchId, assignedCoaches, onRefresh }: Props) {
  const [allCoaches, setAllCoaches] = useState<CoachOption[]>([]);
  const [loadingCoaches, setLoadingCoaches] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCoachId, setSelectedCoachId] = useState("");
  const [selectedTitle, setSelectedTitle] = useState("AssistantCoach");
  const [assigning, setAssigning] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const res = await getAvailableCoaches();
      if (isOk(res)) setAllCoaches(res.data);
      setLoadingCoaches(false);
    })();
  }, []);

  const assignedIds = new Set(assignedCoaches.map((c) => c.coachId));
  const filtered = allCoaches.filter(
    (c) =>
      !assignedIds.has(c.id) &&
      c.fullName.toLowerCase().includes(search.toLowerCase())
  );

  const clearMessages = () => { setError(null); setSuccess(null); };

  const handleAssign = async () => {
    if (!selectedCoachId) { setError("Vui lòng chọn huấn luyện viên."); return; }
    setAssigning(true);
    clearMessages();
    const res = await assignCoach(branchId, { coachId: selectedCoachId, title: selectedTitle });
    if (isOk(res)) {
      setSuccess("Đã phân công huấn luyện viên.");
      setSelectedCoachId("");
      setSearch("");
      await onRefresh();
    } else {
      setError(res.error.message ?? "Phân công thất bại.");
    }
    setAssigning(false);
  };

  const handleRemove = async (coachId: string, name: string) => {
    if (!confirm(`Bỏ phân công "${name}" khỏi cơ sở này?`)) return;
    setRemovingId(coachId);
    clearMessages();
    const res = await removeCoach(branchId, coachId);
    if (isOk(res)) {
      setSuccess("Đã bỏ phân công huấn luyện viên.");
      await onRefresh();
    } else {
      setError("Bỏ phân công thất bại.");
    }
    setRemovingId(null);
  };

  const handleTitleChange = async (coachId: string, newTitle: string) => {
    clearMessages();
    await updateCoachTitle(branchId, coachId, newTitle);
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* Assigned coaches list */}
      <div>
        <p className="mb-3 text-sm font-medium text-text">HLV đang phụ trách cơ sở</p>
        {assignedCoaches.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-text-muted">
            <Users size={32} className="opacity-30" />
            <p className="text-sm">Chưa có huấn luyện viên nào được phân công.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {assignedCoaches.map((coach) => (
              <div
                key={coach.coachId}
                className="flex items-center gap-3 rounded-xl border border-border p-3 bg-background-surface"
              >
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-gray-100">
                  {coach.avatarUrl ? (
                    <Image
                      src={coach.avatarUrl}
                      alt={coach.fullName}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-sm font-bold text-gray-400">
                      {coach.fullName.charAt(0)}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text truncate">{coach.fullName}</p>
                  <select
                    value={coach.title}
                    onChange={(e) => handleTitleChange(coach.coachId, e.target.value)}
                    className="mt-0.5 text-xs border border-border rounded px-1.5 py-0.5 bg-background text-text-muted"
                  >
                    <option value="HeadCoach">HLV Trưởng</option>
                    <option value="AssistantCoach">HLV Phụ trách</option>
                  </select>
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full ${
                    coach.title === "HeadCoach"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-blue-50 text-blue-700"
                  }`}
                >
                  {TITLE_LABELS[coach.title] ?? coach.title}
                </span>
                <button
                  onClick={() => handleRemove(coach.coachId, coach.fullName)}
                  disabled={removingId === coach.coachId}
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
                >
                  {removingId === coach.coachId ? <Spinner size="sm" /> : <Trash2 size={14} />}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add coach */}
      <div className="rounded-xl border border-dashed border-border p-4 space-y-3 bg-background-muted/30">
        <p className="text-sm font-medium text-text">Phân công huấn luyện viên mới</p>
        {loadingCoaches ? (
          <div className="flex justify-center py-4"><Spinner /></div>
        ) : (
          <>
            <input
              type="text"
              placeholder="Tìm kiếm HLV theo tên..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {filtered.length > 0 && (
              <div className="max-h-40 overflow-y-auto space-y-1 border rounded-md bg-background p-1">
                {filtered.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => { setSelectedCoachId(c.id); setSearch(c.fullName); }}
                    className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-left hover:bg-primary/5 ${
                      selectedCoachId === c.id ? "bg-primary/10 font-medium" : ""
                    }`}
                  >
                    <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full bg-gray-100">
                      {c.avatarUrl ? (
                        <Image src={c.avatarUrl} alt={c.fullName} fill className="object-cover" unoptimized />
                      ) : (
                        <span className="flex h-full items-center justify-center text-xs font-bold text-gray-400">
                          {c.fullName.charAt(0)}
                        </span>
                      )}
                    </div>
                    {c.fullName}
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <select
                value={selectedTitle}
                onChange={(e) => setSelectedTitle(e.target.value)}
                className="h-10 rounded-md border border-border bg-background px-3 text-sm"
              >
                <option value="HeadCoach">HLV Trưởng</option>
                <option value="AssistantCoach">HLV Phụ trách</option>
              </select>
              <Button
                size="sm"
                onClick={handleAssign}
                isLoading={assigning}
                disabled={!selectedCoachId}
              >
                <UserPlus size={14} />
                Phân công
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
