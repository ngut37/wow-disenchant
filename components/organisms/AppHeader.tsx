"use client";

import { Modal } from "@/components/atoms/Modal";
import { TabNav } from "@/components/atoms/TabNav";
import { TsmSyncControls } from "@/components/molecules/TsmSyncControls";
import { formatRelativeMinutes, formatSyncedAt } from "@/lib/format";
import { usePrices } from "@/lib/pricesContext";

export const AppHeader = () => {
  const {
    source,
    syncedAt,
    lastUpdatedAt,
    syncing,
    tsmError,
    tsmEnabled,
    revertConfirmOpen,
    prefillToken,
    prefillRemember,
    onTsmEnabledChange,
    onSync,
    onConfirmRevert,
    onCancelRevert,
  } = usePrices();

  const headerStatus =
    source === "tsm" && syncedAt ? formatSyncedAt(syncedAt) : formatRelativeMinutes(lastUpdatedAt);

  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <TabNav />
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">{headerStatus}</p>
        </div>
      </div>

      <TsmSyncControls
        enabled={tsmEnabled}
        onEnabledChange={onTsmEnabledChange}
        onSync={onSync}
        syncing={syncing}
        error={tsmError}
        initialToken={prefillToken}
        initialRemember={prefillRemember}
      />

      <Modal
        open={revertConfirmOpen}
        title="Revert to wowcraft data?"
        description="Switching off TSM API will replace the synced live data with the classic wowcraft snapshot."
        confirmLabel="Revert"
        cancelLabel="Cancel"
        onConfirm={onConfirmRevert}
        onCancel={onCancelRevert}
      />
    </div>
  );
};
