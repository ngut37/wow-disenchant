"use client";

import { useId, useState } from "react";
import { Switch } from "@/components/atoms/Switch";

type TsmSyncControlsProps = {
  enabled: boolean;
  onEnabledChange: (next: boolean) => void;
  onSync: (token: string, remember: boolean) => void;
  syncing: boolean;
  error: string | null;
  initialToken: string;
  initialRemember: boolean;
};

type TsmSyncFormProps = {
  initialToken: string;
  initialRemember: boolean;
  syncing: boolean;
  error: string | null;
  onSync: (token: string, remember: boolean) => void;
};

const TsmSyncForm = ({
  initialToken,
  initialRemember,
  syncing,
  error,
  onSync,
}: TsmSyncFormProps) => {
  const tokenInputId = useId();
  const rememberInputId = useId();

  const [token, setToken] = useState<string>(initialToken);
  const [remember, setRemember] = useState<boolean>(initialRemember);

  const canSync = token.trim().length > 0 && !syncing;

  const handleSync = () => {
    if (!canSync) {
      return;
    }
    onSync(token.trim(), remember);
  };

  return (
    <div className="mt-3 space-y-3">
      <div>
        <label
          htmlFor={tokenInputId}
          className="mb-1 block text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]"
        >
          TSM Access token
        </label>
        <input
          id={tokenInputId}
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="Bearer "
          className="w-full rounded-md border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-3 py-2 text-sm text-[var(--md-sys-color-on-surface)] placeholder:text-[var(--md-sys-color-on-surface-variant)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label
          htmlFor={rememberInputId}
          className="flex cursor-pointer items-center gap-2 text-xs text-[var(--md-sys-color-on-surface-variant)]"
        >
          <input
            id={rememberInputId}
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
            className="h-4 w-4 rounded border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] accent-[var(--md-sys-color-primary)]"
          />
          Remember access token
        </label>

        <button
          type="button"
          onClick={handleSync}
          disabled={!canSync}
          className="rounded-md bg-[var(--md-sys-color-primary)] px-4 py-2 text-sm font-medium text-[var(--md-sys-color-on-primary)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)]"
        >
          {syncing ? "Syncing..." : "Sync"}
        </button>
      </div>

      {error ? <p className="text-xs text-red-400">{error}</p> : null}
    </div>
  );
};

export const TsmSyncControls = ({
  enabled,
  onEnabledChange,
  onSync,
  syncing,
  error,
  initialToken,
  initialRemember,
}: TsmSyncControlsProps) => {
  const labelId = useId();

  return (
    <section className="mb-6 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3">
      <div className="flex items-center justify-between gap-3">
        <span
          id={labelId}
          className="text-sm font-medium text-[var(--md-sys-color-on-surface)]"
        >
          TSM API
          {enabled ? (
            <span className="ml-2 inline-flex items-center rounded-full bg-[var(--md-sys-color-primary)] px-2 py-0.5 text-xs font-semibold text-[var(--md-sys-color-on-primary)]">
              Activated
            </span>
          ) : null}
        </span>
        <Switch
          checked={enabled}
          onChange={onEnabledChange}
          ariaLabelledBy={labelId}
        />
      </div>

      {enabled ? (
        <TsmSyncForm
          initialToken={initialToken}
          initialRemember={initialRemember}
          syncing={syncing}
          error={error}
          onSync={onSync}
        />
      ) : null}
    </section>
  );
};
