"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  Plus, Edit2, Trash2, MapPin, Clock, Users, Wallet, Search,
  ChevronLeft, ChevronRight, Eye, EyeOff
} from "lucide-react";
import { Button, Text, Skeleton, Alert, Spinner } from "@/app/components";
import { getBranches, deleteBranch, updateBranch, type Branch, type BranchFormData } from "../api/branchAdminApi";
import { isOk } from "@/app/lib/api/result";
import { BranchFormModal } from "./BranchFormModal";

const PAGE_SIZE = 12;

function BranchCard({
  branch,
  onEdit,
  onDelete,
  onToggleActive,
  deleting,
  toggling,
}: {
  branch: Branch;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
  deleting: boolean;
  toggling: boolean;
}) {
  return (
    <div
      className={`bg-background-surface rounded-xl border border-border overflow-hidden transition-shadow hover:shadow-md ${
        !branch.isActive ? "opacity-70" : ""
      }`}
    >
      {/* Thumbnail */}
      <div className="relative h-36 bg-gray-100">
        {branch.thumbnail ? (
          <Image
            src={branch.thumbnail}
            alt={branch.name}
            fill
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <MapPin size={32} className="text-gray-300" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

        {/* Status badges */}
        <div className="absolute top-2 left-2 flex gap-1">
          {branch.isFree && (
            <span className="text-[10px] bg-green-500 text-white px-2 py-0.5 rounded-full font-medium">
              Miễn phí
            </span>
          )}
          {!branch.isActive && (
            <span className="text-[10px] bg-gray-500 text-white px-2 py-0.5 rounded-full">
              Tạm dừng
            </span>
          )}
        </div>

        {/* Toggle/Edit/Delete */}
        <div className="absolute top-2 right-2 flex gap-1">
          <button
            onClick={onToggleActive}
            disabled={toggling}
            className="p-1.5 bg-white/90 text-gray-600 hover:text-primary rounded-lg shadow-sm disabled:opacity-50"
            title={branch.isActive ? "Ẩn khỏi trang chủ" : "Hiển thị lên trang chủ"}
          >
            {toggling ? <Spinner size="sm" /> : branch.isActive ? <Eye size={13} /> : <EyeOff size={13} />}
          </button>
          <button
            onClick={onEdit}
            className="p-1.5 bg-white/90 text-gray-600 hover:text-primary rounded-lg shadow-sm"
            title="Chỉnh sửa"
          >
            <Edit2 size={13} />
          </button>
          <button
            onClick={onDelete}
            disabled={deleting}
            className="p-1.5 bg-white/90 text-gray-600 hover:text-red-600 rounded-lg shadow-sm disabled:opacity-50"
            title="Xóa"
          >
            {deleting ? <Spinner size="sm" /> : <Trash2 size={13} />}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-3">
        <div className="mb-2">
          <p className="font-semibold text-text text-sm truncate">{branch.name}</p>
          <p className="text-[11px] text-text-muted">{branch.code}</p>
        </div>

        <div className="space-y-1 text-[11px] text-text-muted">
          {branch.address && (
            <div className="flex items-start gap-1">
              <MapPin size={10} className="mt-0.5 shrink-0" />
              <span className="line-clamp-2">{branch.address}</span>
            </div>
          )}
          {branch.schedule && (
            <div className="flex items-center gap-1">
              <Clock size={10} className="shrink-0" />
              <span className="truncate">{branch.schedule}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Wallet size={10} className="shrink-0" />
            <span>{branch.isFree ? "Miễn phí" : (branch.fee ?? "Liên hệ")}</span>
          </div>
        </div>

        {/* Stats row */}
        <div className="mt-2 pt-2 border-t border-border flex items-center justify-between">
          <div className="flex items-center gap-1 text-[11px] text-text-muted">
            <Users size={10} />
            <span>{branch.activeStudentCount} học viên</span>
          </div>
          {branch.coaches.length > 0 && (
            <div className="flex -space-x-2">
              {branch.coaches.slice(0, 3).map((c) => (
                <div
                  key={c.coachId}
                  className="relative h-6 w-6 overflow-hidden rounded-full border-2 border-white bg-gray-200"
                  title={`${c.fullName} — ${c.title === "HeadCoach" ? "HLV Trưởng" : "HLV Phụ trách"}`}
                >
                  {c.avatarUrl ? (
                    <Image src={c.avatarUrl} alt={c.fullName} fill className="object-cover" unoptimized />
                  ) : (
                    <span className="flex h-full items-center justify-center text-[9px] font-bold text-gray-500">
                      {c.fullName.charAt(0)}
                    </span>
                  )}
                </div>
              ))}
              {branch.coaches.length > 3 && (
                <div className="relative h-6 w-6 overflow-hidden rounded-full border-2 border-white bg-gray-100 flex items-center justify-center">
                  <span className="text-[9px] text-gray-500">+{branch.coaches.length - 3}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function BranchManagement() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pageNumber, setPageNumber] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [modal, setModal] = useState<Branch | "new" | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const fetchBranches = useCallback(async (page: number, term: string) => {
    setLoading(true);
    const result = await getBranches({ pageNumber: page, pageSize: PAGE_SIZE, searchTerm: term || undefined });
    if (isOk(result)) {
      setBranches(result.data.items);
      setTotalCount(result.data.totalCount);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchBranches(pageNumber, search); }, [fetchBranches, pageNumber, search]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPageNumber(1);
    setSearch(searchInput.trim());
  };

  const handleSaved = () => {
    setModal(null);
    fetchBranches(pageNumber, search);
  };

  const handleDelete = async (b: Branch) => {
    if (!confirm(`Xóa cơ sở "${b.name}"?\nHành động này không thể hoàn tác.`)) return;
    setDeletingId(b.id);
    setDeleteError(null);
    const result = await deleteBranch(b.id);
    if (isOk(result)) {
      fetchBranches(pageNumber, search);
    } else {
      setDeleteError(result.error.message ?? "Xóa thất bại. Vui lòng thử lại.");
    }
    setDeletingId(null);
  };

  const handleToggleActive = async (b: Branch) => {
    setTogglingId(b.id);
    setToggleError(null);
    const formData: BranchFormData = {
      code: b.code, name: b.name, shortName: b.shortName, address: b.address,
      area: b.area, thumbnail: b.thumbnail, latitude: b.latitude, longitude: b.longitude,
      schedule: b.schedule, fee: b.fee, isFree: b.isFree, description: b.description,
      isActive: !b.isActive,
    };
    const result = await updateBranch(b.id, formData);
    if (isOk(result)) {
      fetchBranches(pageNumber, search);
    } else {
      setToggleError(result.error.message ?? "Cập nhật trạng thái thất bại. Vui lòng thử lại.");
    }
    setTogglingId(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div>
          <Text size="xl" weight="bold">Quản lý Cơ sở</Text>
          <Text size="sm" color="muted">{totalCount} cơ sở tập luyện</Text>
        </div>
        <Button size="sm" onClick={() => setModal("new")}>
          <Plus size={14} />
          Thêm cơ sở
        </Button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Tìm theo tên, mã, địa chỉ..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="h-10 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <Button type="submit" variant="outline" size="sm">Tìm</Button>
        {search && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => { setSearchInput(""); setSearch(""); setPageNumber(1); }}
          >
            Xóa bộ lọc
          </Button>
        )}
      </form>

      {/* Delete error */}
      {deleteError && (
        <Alert variant="error" title="Không thể xóa cơ sở">
          {deleteError}
        </Alert>
      )}

      {toggleError && (
        <Alert variant="error" title="Không thể cập nhật trạng thái">
          {toggleError}
        </Alert>
      )}

      {/* Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {loading
          ? Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border overflow-hidden">
              <Skeleton className="h-36 w-full rounded-none" />
              <div className="p-3 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-3 w-full" />
              </div>
            </div>
          ))
          : branches.length === 0 ? (
            <div className="col-span-full flex flex-col items-center gap-3 py-16 text-text-muted">
              <MapPin size={48} className="opacity-20" />
              <p className="text-sm">{search ? "Không tìm thấy cơ sở phù hợp." : "Chưa có cơ sở nào."}</p>
            </div>
          )
          : branches.map((b) => (
            <BranchCard
              key={b.id}
              branch={b}
              onEdit={() => setModal(b)}
              onDelete={() => handleDelete(b)}
              onToggleActive={() => handleToggleActive(b)}
              deleting={deletingId === b.id}
              toggling={togglingId === b.id}
            />
          ))
        }
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            disabled={pageNumber === 1 || loading}
          >
            <ChevronLeft size={14} />
          </Button>
          <span className="text-sm text-text-muted px-2">
            Trang {pageNumber} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPageNumber((p) => Math.min(totalPages, p + 1))}
            disabled={pageNumber === totalPages || loading}
          >
            <ChevronRight size={14} />
          </Button>
        </div>
      )}

      {/* Modal */}
      {modal !== null && (
        <BranchFormModal
          branch={modal === "new" ? null : modal}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
