export type BabyPromptAction = "milk" | "water" | "powder";

export type BabyPromptInput = {
  action: BabyPromptAction;
  homeId: string;
  deviceId: string;
  hasValidFeedingContext: boolean;
  /** 用戶本次面板已選「略過」 */
  skipped: boolean;
};

/**
 * 沖奶前是否先引導選寶寶。
 * - 只有沖奶會寫餵養紀錄；出水／出粉不擋。
 * - home／device 尚未載入時不擋，避免誤判。
 * - 用戶略過後，本次面板開啟期間不再提示。
 */
export const shouldPromptForBaby = ({
  action,
  homeId,
  deviceId,
  hasValidFeedingContext,
  skipped,
}: BabyPromptInput): boolean =>
  action === "milk" &&
  Boolean(homeId) &&
  Boolean(deviceId) &&
  !hasValidFeedingContext &&
  !skipped;
