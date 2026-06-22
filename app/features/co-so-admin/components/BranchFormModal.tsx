"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { X, Upload, Loader2 } from "lucide-react";
import { Button, Alert, Input, Spinner, Tabs } from "@/app/components";
import {
  createBranch,
  updateBranch,
  getBranchDetail,
  uploadMedia,
  type Branch,
  type BranchFormData,
  type BranchDetail,
} from "../api/branchAdminApi";
import { isOk } from "@/app/lib/api/result";
import { BranchGalleryTab } from "./BranchGalleryTab";
import { BranchCoachTab } from "./BranchCoachTab";

interface Props {
  branch: Branch | null;
  onClose: () => void;
  onSaved: () => void;
}

const EMPTY: BranchFormData = {
  code: "", name: "", shortName: null, address: null, area: null,
  thumbnail: null, latitude: null, longitude: null,
  schedule: null, fee: null, isFree: false, description: null, isActive: true,
};

const TABS = [
  { id: "info", label: "Thông tin" },
  { id: "gallery", label: "Ảnh gallery" },
  { id: "coaches", label: "Huấn luyện viên" },
];

type FormErrors = Partial<Record<keyof BranchFormData, string>>;

function validate(form: BranchFormData): FormErrors {
  const errs: FormErrors = {};
  if (!form.code.trim()) errs.code = "Mã cơ sở là bắt buộc";
  else if (form.code.length > 50) errs.code = "Tối đa 50 ký tự";
  if (!form.name.trim()) errs.name = "Tên cơ sở là bắt buộc";
  else if (form.name.length > 200) errs.name = "Tối đa 200 ký tự";
  if (form.latitude !== null && (form.latitude < -90 || form.latitude > 90))
    errs.latitude = "Vĩ độ phải trong khoảng -90 đến 90";
  if (form.longitude !== null && (form.longitude < -180 || form.longitude > 180))
    errs.longitude = "Kinh độ phải trong khoảng -180 đến 180";
  return errs;
}

export function BranchFormModal({ branch, onClose, onSaved }: Props) {
  const isEdit = branch !== null;
  const [form, setForm] = useState<BranchFormData>(branch ? { ...branch } : EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("info");
  const [detail, setDetail] = useState<BranchDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const thumbFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEdit && branch && activeTab !== "info") {
      loadDetail();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, isEdit]);

  const loadDetail = async () => {
    if (!branch) return;
    setLoadingDetail(true);
    const res = await getBranchDetail(branch.id);
    if (isOk(res)) setDetail(res.data);
    setLoadingDetail(false);
  };

  const set = <K extends keyof BranchFormData>(key: K, val: BranchFormData[K]) => {
    setForm((f) => ({ ...f, [key]: val }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    const res = await uploadMedia(file);
    if (isOk(res)) {
      set("thumbnail", res.data.url);
    } else {
      setApiError("Upload ảnh thất bại. Vui lòng nhập URL trực tiếp.");
    }
    setUploadingThumb(false);
    if (thumbFileRef.current) thumbFileRef.current.value = "";
  };

  const handleSave = async () => {
    const errs = validate(form);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true);
    setApiError(null);
    const result = isEdit
      ? await updateBranch(branch!.id, form)
      : await createBranch(form);

    if (result.isSuccess) {
      onSaved();
    } else {
      setApiError(result.error.message ?? "Lưu thất bại. Vui lòng thử lại.");
    }
    setSaving(false);
  };

  const field = (
    label: string,
    key: keyof BranchFormData,
    type: "text" | "number" | "textarea" = "text",
    required = false,
    placeholder?: string
  ) => (
    <div>
      <label className="block text-xs font-medium text-text-muted mb-1">
        {label}{required && <span className="text-error ml-0.5">*</span>}
      </label>
      {type === "textarea" ? (
        <textarea
          rows={3}
          className={`w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none ${
            errors[key] ? "border-error" : "border-border"
          } bg-background`}
          value={(form[key] as string) ?? ""}
          placeholder={placeholder}
          onChange={(e) => set(key, e.target.value as BranchFormData[typeof key])}
        />
      ) : (
        <Input
          type={type}
          error={errors[key]}
          placeholder={placeholder}
          value={form[key] !== null && form[key] !== undefined ? String(form[key]) : ""}
          onChange={(e) => {
            const v = e.target.value;
            if (type === "number") {
              set(key, (v === "" ? null : parseFloat(v)) as BranchFormData[typeof key]);
            } else {
              set(key, (v || null) as BranchFormData[typeof key]);
            }
          }}
        />
      )}
      {errors[key] && <p className="text-xs text-error mt-1">{errors[key]}</p>}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="bg-background-surface rounded-xl shadow-xl w-full max-w-2xl max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-border">
          <h2 className="text-lg font-bold text-text">{isEdit ? "Sửa cơ sở" : "Thêm cơ sở mới"}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-background-muted">
            <X size={18} />
          </button>
        </div>

        {/* Tabs (edit mode only) */}
        {isEdit && (
          <div className="px-6 pt-1">
            <Tabs
              items={TABS}
              activeTab={activeTab}
              onChange={setActiveTab}
            />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {apiError && <Alert variant="error" className="mb-4">{apiError}</Alert>}

          {activeTab === "info" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {field("Mã cơ sở", "code", "text", true, "VD: CS01")}
                {field("Tên cơ sở", "name", "text", true, "VD: Cơ sở Hà Đông")}
                {field("Tên ngắn", "shortName", "text", false, "VD: Hà Đông")}
                {field("Khu vực", "area", "text", false, "VD: Hà Đông")}
              </div>

              {field("Địa chỉ", "address", "text", false, "Số nhà, đường, phường/xã, quận/huyện...")}

              <div className="grid grid-cols-2 gap-3">
                {field("Lịch học", "schedule", "text", false, "VD: T2-T4-T6, 18:00-20:00")}
                {field("Học phí", "fee", "text", false, "VD: 300.000đ/tháng")}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {field("Vĩ độ (Latitude)", "latitude", "number", false, "VD: 20.9714")}
                {field("Kinh độ (Longitude)", "longitude", "number", false, "VD: 105.7800")}
              </div>

              {/* Thumbnail */}
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1">Ảnh thumbnail</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="URL ảnh..."
                    value={form.thumbnail ?? ""}
                    onChange={(e) => set("thumbnail", e.target.value || null)}
                    className="flex-1"
                  />
                  <label className="flex items-center gap-1.5 cursor-pointer px-3 h-10 rounded-md border border-border text-sm text-text-muted hover:border-primary hover:text-primary transition-colors whitespace-nowrap">
                    {uploadingThumb ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                    Upload
                    <input
                      ref={thumbFileRef}
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={handleThumbUpload}
                      disabled={uploadingThumb}
                    />
                  </label>
                </div>
                {form.thumbnail && (
                  <div className="relative mt-2 h-24 w-36 overflow-hidden rounded-lg border">
                    <Image src={form.thumbnail} alt="thumbnail" fill className="object-cover" unoptimized />
                  </div>
                )}
              </div>

              {field("Mô tả cơ sở", "description", "textarea", false, "Giới thiệu về cơ sở...")}

              <div className="flex gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFree}
                    onChange={(e) => set("isFree", e.target.checked)}
                    className="rounded accent-primary"
                  />
                  <span className="text-sm text-text">Miễn phí</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => set("isActive", e.target.checked)}
                    className="rounded accent-primary"
                  />
                  <span className="text-sm text-text">Đang hoạt động</span>
                </label>
              </div>
            </div>
          )}

          {activeTab === "gallery" && isEdit && (
            loadingDetail ? (
              <div className="flex justify-center py-10"><Spinner /></div>
            ) : (
              <BranchGalleryTab
                branchId={branch!.id}
                gallery={detail?.galleries ?? []}
                onRefresh={loadDetail}
              />
            )
          )}

          {activeTab === "coaches" && isEdit && (
            loadingDetail ? (
              <div className="flex justify-center py-10"><Spinner /></div>
            ) : (
              <BranchCoachTab
                branchId={branch!.id}
                assignedCoaches={detail?.coaches ?? []}
                onRefresh={loadDetail}
              />
            )
          )}
        </div>

        {/* Footer */}
        {activeTab === "info" && (
          <div className="flex justify-end gap-2 px-6 py-4 border-t border-border bg-background-surface rounded-b-xl">
            <Button variant="outline" onClick={onClose} disabled={saving}>Hủy</Button>
            <Button isLoading={saving} onClick={handleSave}>
              {isEdit ? "Cập nhật" : "Tạo cơ sở"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
