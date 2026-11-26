export const staffRoles = ["owner", "staff"] as const;

export function canViewStaff(role: unknown) {
  return staffRoles.some((allowed) => allowed === role);
}
