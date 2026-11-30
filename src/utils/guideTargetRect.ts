export type GuideTargetRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

type RectLike = {
  left?: number;
  top?: number;
  width?: number;
  height?: number;
};

type SelectorQueryRuntime = {
  ty?: {
    createSelectorQuery?: () => {
      select: (selector: string) => {
        boundingClientRect: (cb: (result: RectLike | null) => void) => {
          exec: (cb?: () => void) => void;
        };
      };
    };
  };
};

const isValidRect = (
  rect: RectLike | null | undefined
): rect is GuideTargetRect =>
  Boolean(
    rect &&
      Number.isFinite(rect.left) &&
      Number.isFinite(rect.top) &&
      Number.isFinite(rect.width) &&
      Number.isFinite(rect.height) &&
      (rect.width || 0) > 0 &&
      (rect.height || 0) > 0
  );

/** Measure a DOM node by id for coachmark cutouts (works across Android ScrollView). */
export const measureGuideTargetRect = (
  targetId: string
): Promise<GuideTargetRect | null> =>
  new Promise((resolve) => {
    if (!targetId) {
      resolve(null);
      return;
    }
    const { ty } = globalThis as SelectorQueryRuntime;
    if (!ty?.createSelectorQuery) {
      resolve(null);
      return;
    }
    try {
      ty.createSelectorQuery()
        .select(`#${targetId}`)
        .boundingClientRect((result) => {
          if (!isValidRect(result)) {
            resolve(null);
            return;
          }
          resolve({
            left: result.left as number,
            top: result.top as number,
            width: result.width as number,
            height: result.height as number,
          });
        })
        .exec();
    } catch {
      resolve(null);
    }
  });

/** Match prior guideTarget / snackbar / banner corner radii. */
export const guideHoleRadiusForTarget = (targetId: string | null): number => {
  if (targetId === "guide-feeding") return 22;
  if (targetId === "guide-smart-prep") return 100;
  if (
    targetId === "guide-gauge" ||
    targetId === "guide-actions" ||
    targetId === "guide-care"
  ) {
    return 28;
  }
  if (targetId === "guide-formula") return 16;
  return 16;
};
