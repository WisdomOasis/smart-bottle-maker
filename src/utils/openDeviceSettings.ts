import { openDeviceDetailPage, showToast } from "@ray-js/ray";
import Strings from "@/i18n";

/**
 * Open the native Tuya device settings / detail page.
 * Prefer DeviceKit `openDeviceDetailPage` (same as safety1st / portable-fan);
 * `navigateTo(functional://settings/...)` is unreliable on Android and hits fail.
 */
export const openDeviceSettings = (deviceId?: string): void => {
  const id = (deviceId ?? "").trim();
  if (!id) {
    showToast({
      title: Strings.getLang("device_settings_unavailable"),
      icon: "none",
    });
    return;
  }

  openDeviceDetailPage({
    deviceId: id,
    fail: () => {
      showToast({
        title: Strings.getLang("device_settings_open_failed"),
        icon: "none",
      });
    },
  });
};
