const SMART_PREP_DONE_PREFIX = "smart-bottle-maker:smart-prep-setup-done:";

type StorageRuntime = typeof globalThis & {
  ty?: {
    getStorageSync?: (input: { key: string }) => unknown;
    setStorageSync?: (input: { key: string; data: unknown }) => void;
  };
};

const smartPrepDoneKey = (homeId: string, deviceId: string) =>
  `${SMART_PREP_DONE_PREFIX}${encodeURIComponent(homeId)}:${encodeURIComponent(
    deviceId
  )}`;

const readBool = (key: string): boolean => {
  try {
    const value = (globalThis as StorageRuntime).ty?.getStorageSync?.({
      key,
    }) as { data?: unknown } | boolean | undefined;
    return (
      (typeof value === "object" && value !== null ? value.data : value) ===
      true
    );
  } catch {
    return false;
  }
};

const writeBool = (key: string, data: boolean): void => {
  try {
    (globalThis as StorageRuntime).ty?.setStorageSync?.({ key, data });
  } catch {
    // Ignore storage failures; UI falls back to available entry points.
  }
};

/** CryAssist／Smart Prep 連動是否已完成（完成後底部 toast 不再出現） */
export const hasCompletedSmartPrepSetup = (
  homeId: string,
  deviceId: string
): boolean => {
  if (!homeId || !deviceId) return false;
  return readBool(smartPrepDoneKey(homeId, deviceId));
};

export const markSmartPrepSetupComplete = (
  homeId: string,
  deviceId: string
): void => {
  if (!homeId || !deviceId) return;
  writeBool(smartPrepDoneKey(homeId, deviceId), true);
};

export const clearSmartPrepSetupComplete = (
  homeId: string,
  deviceId: string
): void => {
  if (!homeId || !deviceId) return;
  writeBool(smartPrepDoneKey(homeId, deviceId), false);
};

/**
 * True when prepare reports at least one CryAssist device with an enabled link.
 * Used to re-show the yellow banner after the user deletes the scene.
 */
export const hasLinkedSmartPrepDevice = (
  devices: readonly { selected?: boolean }[] | null | undefined
): boolean => Boolean(devices?.some((device) => device.selected === true));

/**
 * Bottom setup banner only when a CryAssist device exists and linking is unfinished.
 * Open handler still validates online status.
 */
export const shouldShowSmartPrepSetupSnackbar = (input: {
  deviceId: string;
  completed: boolean;
  hasCryAssistDevice: boolean;
}): boolean =>
  Boolean(input.deviceId) && input.hasCryAssistDevice && !input.completed;

const UNIX_MS_THRESHOLD = 1_000_000_000_000;
const SESSION_REUSE_MS = 10 * 60 * 1000;

/** Reuse a prepare result while its server session is still valid. */
export const isSmartPrepPreparedFresh = (
  prepared: {
    session: string;
    expiresAt: number;
    devices?: readonly unknown[];
  } | null,
  fetchedAt: number,
  now = Date.now()
): boolean => {
  if (!prepared?.session || fetchedAt <= 0) return false;
  // Empty lists are not reusable — always re-probe so linkage fixes show up.
  if (!prepared.devices?.length) return false;
  if (prepared.expiresAt > 0) {
    const expiresMs =
      prepared.expiresAt < UNIX_MS_THRESHOLD
        ? prepared.expiresAt * 1000
        : prepared.expiresAt;
    return expiresMs > now;
  }
  return now - fetchedAt < SESSION_REUSE_MS;
};
