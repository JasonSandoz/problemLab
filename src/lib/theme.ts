/** UI_DESIGN_SYSTEM §4. Values are `light`, `dark`, or `system`. */
export const themeCookieName = "theme";

export function themeFromCookie(
  value: string | undefined,
): "light" | "dark" | undefined {
  if (value === "light" || value === "dark") {
    return value;
  }
  return undefined;
}
