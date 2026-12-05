import type { EnvironmentMachineKind } from "@t3tools/contracts";
import { msg, type Msg } from "gt-react";
import { CloudIcon, LaptopIcon, MonitorIcon, ServerIcon, type LucideProps } from "lucide-react";
import type { FunctionComponent, SVGProps } from "react";
import { LinuxIcon } from "./Icons";

function LucideLike(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    />
  );
}

function MacMiniIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <LucideLike {...props}>
      <rect width="18" height="12" x="3" y="6" rx="2.5" />
      <circle cx="7.5" cy="12" r="1" fill="currentColor" stroke="none" />
    </LucideLike>
  );
}

function MacStudioIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <LucideLike {...props}>
      <rect width="18" height="14" x="3" y="5" rx="2" />
      <path d="M7 15h.01M11 15h.01M15 15h.01" />
    </LucideLike>
  );
}

const ICON_BY_KIND: Record<EnvironmentMachineKind, FunctionComponent<LucideProps>> = {
  server: ServerIcon,
  cloud: CloudIcon,
  linux: LinuxIcon,
  desktop: MonitorIcon,
  laptop: LaptopIcon,
  "mac-mini": MacMiniIcon,
  "mac-studio": MacStudioIcon,
};

export const ENVIRONMENT_MACHINE_KIND_LABELS: Record<EnvironmentMachineKind, string | Msg> = {
  server: msg("Server"),
  cloud: msg("Cloud VM"),
  linux: msg("Linux/WSL"),
  desktop: msg({ context: "machine type" })`Desktop`,
  laptop: msg("Laptop"),
  "mac-mini": msg("Mini PC"),
  "mac-studio": msg("Workstation"),
};

/** Hues that stay legible on both light and dark sidebars. */
export const ENVIRONMENT_ICON_COLORS: ReadonlyArray<{
  readonly value: string;
  readonly label: string | Msg;
}> = [
  { value: "#ef4444", label: msg({ context: "color name" })`Red` },
  { value: "#f97316", label: msg({ context: "color name" })`Orange` },
  { value: "#eab308", label: msg({ context: "color name" })`Yellow` },
  { value: "#22c55e", label: msg({ context: "color name" })`Green` },
  { value: "#14b8a6", label: msg({ context: "color name" })`Teal` },
  { value: "#3b82f6", label: msg({ context: "color name" })`Blue` },
  { value: "#a855f7", label: msg({ context: "color name" })`Purple` },
  { value: "#ec4899", label: msg({ context: "color name" })`Pink` },
];

export function environmentMachineIcon(
  kind: EnvironmentMachineKind,
): FunctionComponent<LucideProps> {
  return ICON_BY_KIND[kind];
}

export function EnvironmentMachineIcon({
  kind,
  color,
  style,
  ...props
}: Omit<LucideProps, "color"> & {
  readonly kind: EnvironmentMachineKind;
  /** The user's color for this machine. Unset keeps the color the caller's classes give. */
  readonly color?: string | null | undefined;
}) {
  const Icon = ICON_BY_KIND[kind];
  // Inline, so it outranks the caller's text color class.
  return <Icon {...props} style={color ? { ...style, color } : style} />;
}
