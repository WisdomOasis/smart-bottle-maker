import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Text, View, showToast } from "@ray-js/ray";
import CustomModeSlider from "@/components/CustomModeSlider";
import Strings from "@/i18n";
import { applyI18nTemplate } from "@/i18n/formatters";
import type { FeedingContextValue } from "@/utils/feedingContextValue";
import {
  formatFeedingAmountLabel,
  formatFeedingPreparedAt,
  settleConfirmationClear,
  type FeedingRecordConfirmation,
} from "@/utils/feedingRecordConfirmation";
import { updateFeedingRecord } from "@/services/feedingRecordConfirmation";
import styles from "./index.module.less";

type Props = {
  context: FeedingContextValue | null;
  record: FeedingRecordConfirmation | null;
  isOnline: boolean;
  clearConfirmation: () => Promise<boolean>;
};

type Phase =
  | "editing"
  | "updating"
  | "clearing"
  | "done"
  | "clear_error"
  | "update_error";

const FeedingRecordConfirmationModal: React.FC<Props> = ({
  context,
  record,
  isOnline,
  clearConfirmation,
}) => {
  const [remainingAmount, setRemainingAmount] = useState(
    record?.preparedAmount ?? 0
  );
  const [consumedAmount, setConsumedAmount] = useState(0);
  const [phase, setPhase] = useState<Phase>("editing");
  const [dismissed, setDismissed] = useState(false);
  const [recordUpdated, setRecordUpdated] = useState(false);
  const busy = phase === "updating" || phase === "clearing";

  useEffect(() => {
    setRemainingAmount(record?.preparedAmount ?? 0);
    setConsumedAmount(0);
    setPhase("editing");
    setDismissed(false);
    setRecordUpdated(false);
  }, [record?.feedingRecordID]);

  const clearAndDismiss = useCallback(async () => {
    if (!isOnline) {
      setDismissed(true);
      return;
    }
    setPhase("clearing");
    const cleared = await settleConfirmationClear(clearConfirmation);
    if (cleared) {
      setDismissed(true);
      return;
    }
    setPhase("clear_error");
  }, [clearConfirmation, isOnline]);

  const save = useCallback(async () => {
    if (!context || !record || !isOnline || busy) return;
    if (recordUpdated) {
      await clearAndDismiss();
      return;
    }
    setPhase("updating");
    const nextConsumed = record.preparedAmount - remainingAmount;
    try {
      await updateFeedingRecord({ context, record, remainingAmount });
      setRecordUpdated(true);
      setConsumedAmount(nextConsumed);
      /* Keep DP pending until OK so parent does not unmount this success dialog. */
      setPhase("done");
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Feeding record confirmation update failed", error);
      setPhase("update_error");
      showToast({
        title: Strings.getLang("feeding_confirmation_update_failed"),
        icon: "none",
      });
    }
  }, [
    busy,
    clearAndDismiss,
    context,
    isOnline,
    record,
    recordUpdated,
    remainingAmount,
  ]);

  const confirmDone = useCallback(async () => {
    if (busy) return;
    await clearAndDismiss();
  }, [busy, clearAndDismiss]);

  const bodyText = useMemo(() => {
    if (!context || !record) return "";
    return applyI18nTemplate(Strings.getLang("feeding_confirmation_body"), [
      formatFeedingAmountLabel(record.preparedAmount, record.unit),
      formatFeedingPreparedAt(record.completedAt, context.timezoneID),
    ]);
  }, [context, record]);

  const doneBodyText = useMemo(() => {
    if (!record) return "";
    return applyI18nTemplate(
      Strings.getLang("feeding_confirmation_updated_body"),
      [formatFeedingAmountLabel(consumedAmount, record.unit)]
    );
  }, [consumedAmount, record]);

  if (dismissed) return null;

  if (!context || !record) {
    return (
      <View className={styles.mask}>
        <View className={styles.card}>
          <Text className={styles.title}>
            {Strings.getLang("feeding_confirmation_title")}
          </Text>
          <Text className={styles.body}>
            {Strings.getLang("feeding_confirmation_unavailable")}
          </Text>
          <View
            className={styles.singleAction}
            onClick={() => clearAndDismiss()}
          >
            <Text className={styles.primaryText}>
              {Strings.getLang("common_close")}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (phase === "done" || (phase === "clear_error" && recordUpdated)) {
    return (
      <View className={styles.mask}>
        <View className={styles.card}>
          <Text className={styles.title}>
            {Strings.getLang("feeding_confirmation_updated_title")}
          </Text>
          <Text className={styles.body}>{doneBodyText}</Text>
          {phase === "clear_error" ? (
            <Text className={styles.errorText}>
              {Strings.getLang("feeding_confirmation_clear_failed")}
            </Text>
          ) : null}
          <View
            className={styles.singleAction}
            onClick={busy ? undefined : () => confirmDone()}
          >
            <Text className={styles.primaryText}>
              {busy
                ? Strings.getLang("feeding_confirmation_saving")
                : phase === "clear_error"
                ? Strings.getLang("common_confirm")
                : Strings.getLang("common_ok")}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  const unitLabel = record.unit === "ml" ? "mL" : "oz";
  const errorText =
    phase === "update_error"
      ? Strings.getLang("feeding_confirmation_update_failed")
      : phase === "clear_error"
      ? Strings.getLang("feeding_confirmation_clear_failed")
      : "";

  return (
    <View className={styles.mask}>
      <View className={styles.card}>
        <Text className={styles.title}>
          {Strings.getLang("feeding_confirmation_title")}
        </Text>
        <Text className={styles.body}>{bodyText}</Text>
        <View className={styles.amountPanel}>
          <View className={styles.amountHeader}>
            <Text className={styles.amountLabel}>
              {Strings.getLang("feeding_confirmation_remaining")}
            </Text>
            <Text className={styles.amountValue}>
              {remainingAmount} {unitLabel}
            </Text>
          </View>
          <CustomModeSlider
            min={0}
            max={record.preparedAmount}
            step={1}
            value={remainingAmount}
            disabled={busy || !isOnline}
            onChange={setRemainingAmount}
          />
          <View className={styles.rangeLabels}>
            <Text className={styles.rangeText}>0 {unitLabel}</Text>
            <Text className={styles.rangeText}>
              {record.preparedAmount} {unitLabel}
            </Text>
          </View>
        </View>
        {!isOnline ? (
          <Text className={styles.errorText}>
            {Strings.getLang("feeding_confirmation_offline")}
          </Text>
        ) : errorText ? (
          <Text className={styles.errorText}>{errorText}</Text>
        ) : null}
        <View className={styles.actions}>
          <View
            className={styles.action}
            onClick={busy ? undefined : () => clearAndDismiss()}
          >
            <Text className={styles.ghostText}>
              {Strings.getLang("common_cancel")}
            </Text>
          </View>
          <View
            className={styles.action}
            onClick={!isOnline || busy ? undefined : () => save()}
          >
            <Text className={styles.primaryText}>
              {busy
                ? Strings.getLang("feeding_confirmation_saving")
                : phase === "clear_error" && recordUpdated
                ? Strings.getLang("common_confirm")
                : Strings.getLang("common_save")}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default FeedingRecordConfirmationModal;
