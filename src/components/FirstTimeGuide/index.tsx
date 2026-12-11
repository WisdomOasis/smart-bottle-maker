/* eslint-disable react/require-default-props */
import React, { useEffect, useState } from "react";
import { Text, View } from "@ray-js/ray";
import clsx from "clsx";
import Strings from "@/i18n";
import type { I18nKey } from "@/i18n/strings";
import { buildFirstTimeGuideSteps } from "@/constant/firstTimeGuide";
import {
  guideHoleRadiusForTarget,
  measureGuideTargetRect,
  type GuideTargetRect,
} from "@/utils/guideTargetRect";
import styles from "./index.module.less";

type Props = {
  includeSmartPrep: boolean;
  /** 從寶寶面板返回時要接續的步驟 */
  initialStep?: number;
  /** 已綁定寶寶：不再顯示「設定寶寶」按鈕 */
  feedingProfileReady?: boolean;
  /** 打開寶寶選擇面板；resumeStep 為返回後要顯示的步驟 */
  onSetUpBaby?: (resumeStep: number) => void;
  onFinish: () => void;
  onTargetChange: (targetId: string | null) => void;
};

const t = (key: I18nKey) => Strings.getLang(key);

/** Slight pad so the ring clears the highlighted surface. */
const PAD = 4;
/**
 * Wait for scrollIntoView + layout paint before measuring.
 * Android ScrollView settles slower than iOS.
 */
const MEASURE_DELAYS_MS = [280, 480, 720];

const rectsClose = (a: GuideTargetRect, b: GuideTargetRect): boolean =>
  Math.abs(a.left - b.left) < 1.5 &&
  Math.abs(a.top - b.top) < 1.5 &&
  Math.abs(a.width - b.width) < 1.5 &&
  Math.abs(a.height - b.height) < 1.5;

const FirstTimeGuide: React.FC<Props> = ({
  includeSmartPrep,
  initialStep = 0,
  feedingProfileReady = false,
  onSetUpBaby,
  onFinish,
  onTargetChange,
}) => {
  const steps = buildFirstTimeGuideSteps(includeSmartPrep);
  const [step, setStep] = useState(Math.max(0, initialStep));
  const [hole, setHole] = useState<GuideTargetRect | null>(null);
  const index = Math.min(step, steps.length - 1);
  const current = steps[index];
  const isLast = index >= steps.length - 1;
  const radius = guideHoleRadiusForTarget(current.targetId);
  const showSetUpBaby =
    current.action === "setup_baby" &&
    !feedingProfileReady &&
    Boolean(onSetUpBaby);

  useEffect(() => {
    onTargetChange(current.targetId);
  }, [current.targetId, onTargetChange]);

  useEffect(() => () => onTargetChange(null), [onTargetChange]);

  useEffect(() => {
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let lastApplied: GuideTargetRect | null = null;

    const applyRect = (rect: GuideTargetRect | null) => {
      if (cancelled || !rect) return;
      const next = {
        left: Math.max(0, rect.left - PAD),
        top: Math.max(0, rect.top - PAD),
        width: rect.width + PAD * 2,
        height: rect.height + PAD * 2,
      };
      if (lastApplied && rectsClose(lastApplied, next)) return;
      lastApplied = next;
      setHole(next);
    };

    if (!current.targetId) {
      setHole(null);
      return undefined;
    }

    setHole(null);
    MEASURE_DELAYS_MS.forEach((delay) => {
      timers.push(
        setTimeout(() => {
          measureGuideTargetRect(current.targetId as string)
            .then(applyRect)
            .catch(() => undefined);
        }, delay)
      );
    });

    return () => {
      cancelled = true;
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [current.targetId]);

  const goNext = () => {
    if (isLast) {
      onFinish();
      return;
    }
    setStep(index + 1);
  };

  const setUpBaby = () => {
    if (!onSetUpBaby) return;
    if (isLast) onFinish();
    onSetUpBaby(index + 1);
  };

  return (
    <View className={styles.root} catchMove>
      {/* Full-screen hit target: box-shadow dim alone does not capture touches. */}
      <View className={styles.touchBlocker} catchMove />
      {hole ? (
        <View
          className={styles.holeCutout}
          style={{
            left: `${hole.left}px`,
            top: `${hole.top}px`,
            width: `${hole.width}px`,
            height: `${hole.height}px`,
            borderRadius: `${radius}px`,
          }}
        />
      ) : (
        <View className={styles.overlay} />
      )}
      <View
        className={clsx(
          styles.cardSlot,
          current.cardPlace === "top" && styles.cardTop,
          current.cardPlace === "bottom" && styles.cardBottom,
          current.cardPlace === "center" && styles.cardCenter
        )}
      >
        <View className={styles.card}>
          <View className={styles.dots}>
            {steps.map((item, dotIndex) => (
              <View
                key={item.title}
                className={clsx(
                  styles.dot,
                  dotIndex === index && styles.dotActive
                )}
              />
            ))}
          </View>
          <Text className={styles.title}>{t(current.title)}</Text>
          <Text className={styles.body}>{t(current.body)}</Text>
          <View className={styles.actions}>
            {showSetUpBaby ? (
              <>
                <View className={styles.skipButton} onClick={goNext}>
                  <Text className={styles.skipText}>
                    {t(isLast ? "first_guide_done" : "first_guide_next")}
                  </Text>
                </View>
                <View className={styles.nextButton} onClick={setUpBaby}>
                  <Text className={styles.nextText}>
                    {t("first_guide_record_action")}
                  </Text>
                </View>
              </>
            ) : null}
            {showSetUpBaby || isLast ? null : (
              <View className={styles.skipButton} onClick={onFinish}>
                <Text className={styles.skipText}>{t("first_guide_skip")}</Text>
              </View>
            )}
            {showSetUpBaby ? null : (
              <View
                className={clsx(
                  styles.nextButton,
                  isLast && styles.nextButtonSolo
                )}
                onClick={goNext}
              >
                <Text className={styles.nextText}>
                  {t(isLast ? "first_guide_done" : "first_guide_next")}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </View>
  );
};

export default FirstTimeGuide;
