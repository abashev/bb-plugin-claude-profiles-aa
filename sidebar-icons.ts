import type { Profile, ThreadChoice } from "./resolve.ts";

export const ICON_COLORS = ["red", "purple", "blue", "teal", "green", "pink"] as const;
export type IconColor = (typeof ICON_COLORS)[number];

export const iconTints: Record<IconColor, { light: string; dark: string }> = {
  red: { light: "#dc2626", dark: "#ff6060" },
  purple: { light: "#9333ea", dark: "#c084fc" },
  blue: { light: "#2563eb", dark: "#60a5fa" },
  teal: { light: "#0f766e", dark: "#2dd4bf" },
  green: { light: "#15803d", dark: "#84cc16" },
  pink: { light: "#db2777", dark: "#f472b6" },
};

// bb's bundled thread list puts the title link and the icon container next
// to one another. Tint only the logo mask, leaving its shape and layout to bb.
export function sidebarIconCss(profiles: Profile[], choices: Record<string, ThreadChoice>): string {
  const colors = new Map(profiles.map((profile) => [profile.id, profile.iconColor]));
  const rules: string[] = [];
  for (const [threadId, choice] of Object.entries(choices)) {
    const color = colors.get(choice.profileId);
    if (!color || !/^[a-zA-Z0-9_-]+$/.test(threadId)) continue;
    const { light, dark } = iconTints[color];
    rules.push(
      `[data-sidebar-thread-id="${threadId}"] ~ * [data-sidebar-thread-provider="claude-code"] [data-provider-logo] { color: light-dark(${light}, ${dark}); }`,
    );
  }
  return rules.join("\n");
}
