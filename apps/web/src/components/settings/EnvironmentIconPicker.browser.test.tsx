import { EnvironmentId, ExecutionEnvironmentDescriptor, ServerSettings } from "@t3tools/contracts";
import * as Schema from "effect/Schema";
import { describe, expect, it, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import "~/index.css";
import { render } from "../../../test/render";
import { Menu, MenuPopup, MenuTrigger } from "../ui/menu";
import { EnvironmentIconMenu } from "./EnvironmentIconPicker";

const state = vi.hoisted(() => ({ updateSettings: vi.fn(), canWriteSettings: true }));

vi.mock(import("../../hooks/useSettings"), async (original) => ({
  ...(await original()),
  useUpdateEnvironmentSettings: (() => state.updateSettings) as never,
}));
vi.mock(import("../../state/session"), async (original) => ({
  ...(await original()),
  useEnvironmentScope: (() => state.canWriteSettings) as never,
}));

const environmentId = EnvironmentId.make("env-1");
const decodeDescriptor = Schema.decodeSync(ExecutionEnvironmentDescriptor);
const decodeSettings = Schema.decodeSync(ServerSettings);
type SettingsInput = typeof ServerSettings.Encoded;

function serverConfig(settings: SettingsInput) {
  return {
    environment: decodeDescriptor({
      environmentId,
      label: "GlassWarrior",
      platform: { os: "linux", arch: "x64", machine: "desktop" },
      serverVersion: "1.0.0",
      capabilities: {},
    }),
    settings: decodeSettings(settings),
  };
}

async function openColorMenu(settings: SettingsInput) {
  state.updateSettings.mockClear();
  const screen = await render(
    <Menu>
      <MenuTrigger>More actions</MenuTrigger>
      <MenuPopup>
        <EnvironmentIconMenu environmentId={environmentId} serverConfig={serverConfig(settings)} />
      </MenuPopup>
    </Menu>,
  );
  await userEvent.click(screen.getByRole("button", { name: "More actions" }));
  await userEvent.click(page.getByRole("menuitem", { name: "Icon color" }));
  return screen;
}

describe("environment icon color menu", () => {
  it("saves the color the user picks for the machine icon", async () => {
    state.canWriteSettings = true;
    await using _screen = await openColorMenu({});

    await expect
      .element(page.getByRole("menuitemradio", { name: "Default" }))
      .toHaveAttribute("aria-checked", "true");
    await userEvent.click(page.getByRole("menuitemradio", { name: "Blue" }));

    expect(state.updateSettings).toHaveBeenCalledExactlyOnceWith({
      environmentIconColor: "#3b82f6",
    });
  });

  it("shows the saved color as chosen and clears it back to the default", async () => {
    state.canWriteSettings = true;
    await using _screen = await openColorMenu({ environmentIconColor: "#3B82F6" });

    await expect
      .element(page.getByRole("menuitemradio", { name: "Blue" }))
      .toHaveAttribute("aria-checked", "true");
    const icon = page.getByRole("menuitem", { name: "Icon", exact: true }).element();
    expect(getComputedStyle(icon.querySelector("svg")!).color).toBe("rgb(59, 130, 246)");
    await userEvent.click(page.getByRole("menuitemradio", { name: "Default" }));

    expect(state.updateSettings).toHaveBeenCalledExactlyOnceWith({ environmentIconColor: null });
  });

  it("does not change the color without permission to write settings", async () => {
    state.canWriteSettings = false;
    await using _screen = await openColorMenu({});

    await expect
      .element(page.getByRole("menuitemradio", { name: "Blue" }))
      .toHaveAttribute("aria-disabled", "true");
    expect(state.updateSettings).not.toHaveBeenCalled();
  });
});
