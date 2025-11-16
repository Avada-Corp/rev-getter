export type UserRole = "Admin" | "SuperAdmin" | "Marketing" | "QA";

export interface UserWithRole {
  userRole?: UserRole;
  // Для обратной совместимости
  isAdmin?: boolean;
  isSuperAdmin?: boolean;
}

// Хелпер функции для проверки ролей
export const isAdmin = (user: UserWithRole): boolean => {
  if (user.userRole) {
    return user.userRole === "Admin";
  }
  // Fallback для старых пользователей
  return user.isAdmin || false;
};

export const isSuperAdmin = (user: UserWithRole): boolean => {
  if (user.userRole) {
    return user.userRole === "SuperAdmin";
  }
  // Fallback для старых пользователей
  return user.isSuperAdmin || false;
};

export const isMarketing = (user: UserWithRole): boolean => {
  return user.userRole === "Marketing";
};

export const isQA = (user: UserWithRole): boolean => {
  return user.userRole === "QA";
};

export const hasAdminAccess = (user: UserWithRole): boolean => {
  if (user.userRole) {
    return ["Admin", "SuperAdmin"].includes(user.userRole);
  }
  // Fallback для старых пользователей
  return user.isAdmin || user.isSuperAdmin || false;
};

// Безопасная проверка роли с fallback
export const checkUserRole = (user: UserWithRole, requiredRole: UserRole): boolean => {
  if (user.userRole) {
    return user.userRole === requiredRole;
  }

  // Fallback для старых пользователей
  if (requiredRole === "Admin" && user.isAdmin) return true;
  if (requiredRole === "SuperAdmin" && user.isSuperAdmin) return true;

  return false;
};
