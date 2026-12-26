import { PluginSettingTab, type SettingDefinitionItem } from "obsidian";
import { DEFAULT_SETTINGS } from "./shared-vault-config";
import type SharedVaultPlugin from "./shared-vault-plugin";
import type { SharedVaultSettingKey, SharedVaultSettings } from "./shared-vault-types";

export class SharedVaultSettingTab extends PluginSettingTab {
  private draftSettings: SharedVaultSettings | null = null;

  constructor(app: SharedVaultPlugin["app"], private readonly plugin: SharedVaultPlugin) {
    super(app, plugin);
  }

  hide(): void {
    const draftSettings = this.draftSettings;
    this.draftSettings = null;

    if (draftSettings && !this.areSettingsEqual(draftSettings, this.plugin.settings)) {
      this.plugin.settings = draftSettings;
      void this.plugin.saveSettings();
    }

    super.hide();
  }

  getSettingDefinitions(): SettingDefinitionItem<SharedVaultSettingKey>[] {
    return [
      {
        name: "Auto sync interval",
        desc: "Interval in seconds for rescanning operation-cache.",
        control: {
          type: "number",
          key: "autoSyncIntervalSec",
          placeholder: String(DEFAULT_SETTINGS.autoSyncIntervalSec),
          defaultValue: DEFAULT_SETTINGS.autoSyncIntervalSec,
          min: 1,
          validate: (value) => Number.isFinite(value) && value > 0 ? undefined : "Enter a value greater than 0."
        }
      },
      {
        name: "Cache ttl days",
        desc: "Number of days before inactive nodes are evicted.",
        control: {
          type: "number",
          key: "cacheTtlDays",
          placeholder: String(DEFAULT_SETTINGS.cacheTtlDays),
          defaultValue: DEFAULT_SETTINGS.cacheTtlDays,
          min: 1,
          validate: (value) => Number.isFinite(value) && value > 0 ? undefined : "Enter a value greater than 0."
        }
      }
    ];
  }

  override getControlValue(key: SharedVaultSettingKey): unknown {
    return this.getDraftSettings()[key];
  }

  override setControlValue(key: SharedVaultSettingKey, value: unknown): void | Promise<void> {
    if (key === "autoSyncIntervalSec") {
      const numericValue = typeof value === "number" ? value : Number(value);
      this.getDraftSettings().autoSyncIntervalSec = Number.isFinite(numericValue) && numericValue > 0
        ? numericValue
        : DEFAULT_SETTINGS.autoSyncIntervalSec;
      return undefined;
    }

    if (key === "cacheTtlDays") {
      const numericValue = typeof value === "number" ? value : Number(value);
      this.getDraftSettings().cacheTtlDays = Number.isFinite(numericValue) && numericValue > 0
        ? numericValue
        : DEFAULT_SETTINGS.cacheTtlDays;
      return undefined;
    }

    return undefined;
  }

  private getDraftSettings(): SharedVaultSettings {
    this.draftSettings ??= { ...this.plugin.settings };
    return this.draftSettings;
  }

  private areSettingsEqual(left: SharedVaultSettings, right: SharedVaultSettings): boolean {
    return left.autoSyncIntervalSec === right.autoSyncIntervalSec
      && left.cacheTtlDays === right.cacheTtlDays
      && left.operationCacheDir === right.operationCacheDir
      && left.snapshotDir === right.snapshotDir;
  }
}
