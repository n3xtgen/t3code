import {
  AuthSettingsWriteScope,
  ENVIRONMENT_MACHINE_KINDS,
  isEnvironmentMachineKind,
  resolveEnvironmentMachineColor,
  resolveEnvironmentMachineKind,
  type EnvironmentId,
  type ServerConfig,
} from "@t3tools/contracts";
import { msg, T, useGT, useMessages } from "gt-react";
import { PaletteIcon } from "lucide-react";

import { m, type MessageResolver } from "../../i18n/messages";
import { useUpdateEnvironmentSettings } from "../../hooks/useSettings";
import { useEnvironmentScope } from "../../state/session";
import {
  ENVIRONMENT_ICON_COLORS,
  ENVIRONMENT_MACHINE_KIND_LABELS,
  EnvironmentMachineIcon,
} from "../EnvironmentMachineIcon";
import {
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubPopup,
  MenuSubTrigger,
} from "../ui/menu";

function resolveEnvironmentIconPickerLock(
  input: {
    readonly serverConfig: Pick<ServerConfig, "environment"> | null;
    readonly operateAccess: "granted" | "denied" | "pending";
  },
  resolve: MessageResolver = m,
): string | null {
  if (input.serverConfig === null) {
    return resolve(msg("Connect to this environment to change its icon."));
  }
  if (input.operateAccess !== "granted") {
    return resolve(msg("Your session on this environment cannot change its settings."));
  }
  return null;
}

export function EnvironmentIconMenu({
  environmentId,
  serverConfig,
}: {
  readonly environmentId: EnvironmentId;
  readonly serverConfig: Pick<ServerConfig, "environment" | "settings"> | null;
}) {
  const gt = useGT();
  const resolve = useMessages();
  const updateSettings = useUpdateEnvironmentSettings(environmentId);
  const operateAccess = useEnvironmentScope(environmentId, AuthSettingsWriteScope)
    ? "granted"
    : "denied";
  const lock = resolveEnvironmentIconPickerLock({ serverConfig, operateAccess }, resolve);
  const detected = serverConfig?.environment.platform.machine ?? "server";
  const resolved = resolveEnvironmentMachineKind(serverConfig);
  const color = resolveEnvironmentMachineColor(serverConfig)?.toLowerCase() ?? "";
  const lockNotice =
    lock !== null ? (
      <>
        <MenuItem disabled className="whitespace-normal">
          {lock}
        </MenuItem>
        <MenuSeparator />
      </>
    ) : null;

  return (
    <>
      <MenuSub>
        <MenuSubTrigger>
          <EnvironmentMachineIcon kind={resolved} color={color} />
          <T>Icon</T>
        </MenuSubTrigger>
        <MenuSubPopup>
          {lockNotice}
          <MenuRadioGroup
            value={resolved}
            onValueChange={(next) => {
              if (lock !== null || !isEnvironmentMachineKind(next)) return;
              updateSettings({ environmentIcon: next === detected ? null : next });
            }}
          >
            {ENVIRONMENT_MACHINE_KINDS.map((kind) => (
              <MenuRadioItem key={kind} value={kind} disabled={lock !== null}>
                <span className="flex min-w-0 items-center gap-2">
                  <EnvironmentMachineIcon kind={kind} className="size-3.5 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">
                    {resolve(ENVIRONMENT_MACHINE_KIND_LABELS[kind])}
                  </span>
                  {kind === detected ? (
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {serverConfig?.environment.platform.machine
                        ? gt({ context: "machine kind detected automatically" })`detected`
                        : gt({ context: "machine kind used when none is detected" })`default`}
                    </span>
                  ) : null}
                </span>
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuSubPopup>
      </MenuSub>
      <MenuSub>
        <MenuSubTrigger>
          <PaletteIcon />
          <T>Icon color</T>
        </MenuSubTrigger>
        <MenuSubPopup>
          {lockNotice}
          <MenuRadioGroup
            value={color}
            onValueChange={(next) => {
              if (lock !== null || typeof next !== "string") return;
              updateSettings({ environmentIconColor: next === "" ? null : next });
            }}
          >
            <MenuRadioItem value="" disabled={lock !== null}>
              <span className="flex min-w-0 items-center gap-2">
                <EnvironmentMachineIcon
                  kind={resolved}
                  className="size-3.5 shrink-0 text-icon-muted"
                />
                <span className="min-w-0 flex-1 truncate">
                  {gt({ context: "machine icon color, the theme's own" })`Default`}
                </span>
              </span>
            </MenuRadioItem>
            {ENVIRONMENT_ICON_COLORS.map((option) => (
              <MenuRadioItem key={option.value} value={option.value} disabled={lock !== null}>
                <span className="flex min-w-0 items-center gap-2">
                  <EnvironmentMachineIcon
                    kind={resolved}
                    color={option.value}
                    className="size-3.5 shrink-0"
                  />
                  <span className="min-w-0 flex-1 truncate">{resolve(option.label)}</span>
                </span>
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuSubPopup>
      </MenuSub>
    </>
  );
}
