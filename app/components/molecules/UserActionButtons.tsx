import React from "react";
import { Edit2, Trash2, UserCheck, UserX, UserMinus } from "lucide-react";
import { UserRole, UserStatus } from "@/app/types/user";
import { canPerformAction } from "@/app/lib/utils/auth";

interface UserActionButtonsProps {
  currentUserId: string;
  currentUserRole: UserRole | string;
  targetUserId: string;
  targetUserStatus?: UserStatus;
  onEdit: () => void;
  onChangeRole: () => void;
  onDelete: () => void;
  onChangeStatus?: (status: UserStatus) => void;
}

export function UserActionButtons({
  currentUserId,
  currentUserRole,
  targetUserId,
  targetUserStatus,
  onEdit,
  onChangeRole,
  onDelete,
  onChangeStatus,
}: UserActionButtonsProps) {
  const isSelf = currentUserId === targetUserId;

  const canChangeRole   = canPerformAction(currentUserRole, "change_role");
  const canChangeStatus = canPerformAction(currentUserRole, "change_status") && !isSelf;
  const canDelete       = canPerformAction(currentUserRole, "delete_user") && !isSelf;

  return (
    <div className="flex items-center space-x-2 text-sm">
      {canChangeStatus && onChangeStatus && (
        <>
          {targetUserStatus !== UserStatus.Active && (
            <button
              onClick={() => onChangeStatus(UserStatus.Active)}
              className="text-green-600 hover:text-green-900 transition-colors"
              title="Kích hoạt"
            >
              <UserCheck className="h-4 w-4" />
            </button>
          )}
          {targetUserStatus !== UserStatus.Suspended && (
            <button
              onClick={() => onChangeStatus(UserStatus.Suspended)}
              className="text-orange-500 hover:text-orange-800 transition-colors"
              title="Tạm khóa"
            >
              <UserMinus className="h-4 w-4" />
            </button>
          )}
          {targetUserStatus !== UserStatus.Inactive && (
            <button
              onClick={() => onChangeStatus(UserStatus.Inactive)}
              className="text-gray-500 hover:text-gray-800 transition-colors"
              title="Vô hiệu hóa"
            >
              <UserX className="h-4 w-4" />
            </button>
          )}
        </>
      )}

      {canChangeRole && (
        <button
          onClick={onChangeRole}
          className="text-purple-600 hover:text-purple-900 transition-colors"
          title="Phân quyền"
        >
          <Edit2 className="h-4 w-4" />
        </button>
      )}

      {canDelete && (
        <button
          onClick={onDelete}
          className="text-red-600 hover:text-red-900 transition-colors"
          title="Xóa người dùng"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
