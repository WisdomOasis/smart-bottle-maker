/* eslint-disable react/require-default-props */
import React from "react";
import { View, Text } from "@ray-js/ray";
import Strings from "@/i18n";
import type { I18nKey } from "@/i18n/strings";
import styles from "./index.module.less";

interface Props {
  visible: boolean;
  /** 略過：本次直接沖奶，不寫餵養紀錄 */
  onSkip: () => void;
  /** 開啟寶寶選擇面板 */
  onChoose: () => void;
  /** 點遮罩關閉：不沖奶 */
  onDismiss: () => void;
}

/** 沖奶前尚未綁定寶寶時，引導先選擇寶寶 */
const BabyRequiredPromptModal: React.FC<Props> = ({
  visible,
  onSkip,
  onChoose,
  onDismiss,
}) => {
  const t = (key: I18nKey) => Strings.getLang(key);

  if (!visible) return null;

  return (
    <View className={styles.overlay} onClick={onDismiss}>
      <View
        className={styles.sheet}
        onClick={(e: { stopPropagation?: () => void }) =>
          e?.stopPropagation?.()
        }
      >
        <View className={styles.content}>
          <Text className={styles.title}>{t("baby_required_title")}</Text>
          <Text className={styles.message}>{t("baby_required_body")}</Text>
        </View>
        <View className={styles.divider} />
        <View className={styles.actions}>
          <View className={styles.btnRow} onClick={onSkip}>
            <Text className={styles.btnCancelText}>
              {t("baby_required_skip")}
            </Text>
          </View>
          <View className={styles.btnDivider} />
          <View className={styles.btnRow} onClick={onChoose}>
            <Text className={styles.btnConfirmText}>
              {t("baby_required_choose")}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default BabyRequiredPromptModal;
