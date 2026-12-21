import { create } from "zustand";
import type { CustomClauseRole, LocationTagLevel, SrsBox, SrsReviewRun, UserProgress, VersePOA, VerseSegment, PathReminder, PathProgress } from "@/types";
import { clearProgress, getDefaultProgress, loadProgress, saveProgress } from "@/lib/storage";
import { syncProgressToServer } from "@/lib/accountApiClient";
import { useAuthStore } from "@/store/useAuthStore";
import { LOCAL_USER_ID } from "@/lib/authConfig";
import { syncMemorizedEntities, addChapterVersesToEntities } from "@/lib/memorizedEntities";
import type { SrsPhase } from "@/lib/srs";
import { createStreakActions, type StreakLoadStatus } from "@/store/streakActions";
import { createSrsReviewActions } from "@/store/srsReviewActions";
import { createManualEntityActions } from "@/store/manualEntityActions";
import { createBuildingViewActions } from "@/store/buildingViewActions";
import { createVersePOAActions } from "@/store/versePOAActions";
import { createLocationTagActions } from "@/store/locationTagActions";
import { createBuiltPalaceActions, type BuiltPalaceActions } from "@/store/builtPalaceActions";
import { createPegMasterListActions } from "@/store/pegMasterListActions";
import { createCustomClauseRoleActions } from "@/store/customClauseRoleActions";
import { createSessionCheckpointActions } from "@/store/sessionCheckpointActions";
import { createProblemVerseActions } from "@/store/problemVerseActions";
import { createReviewSettingsActions } from "@/store/reviewSettingsActions";
import { createLearnSettingsActions, type LearnSettingsActions } from "@/store/learnSettingsActions";
import { createPathActions } from "@/store/pathActions";
import { createStumbleTrackingActions } from "@/store/stumbleTrackingActions";
import { createVespersActions } from "@/store/vespersActions";
import { createRankActions } from "@/store/rankActions";
import { setBuiltInSectionsOff } from "@/lib/sectionOverrides";
import { setProseMode } from "@/lib/senseLineMode";

export type { StreakLoadStatus };

interface ProgressActions {
  hydrate: (userId: string) => void;
  incrementStreak: () => void;
  resetStreak: () => void;
  consumeStreakFreeze: () => boolean;
  addStreakFreeze: (amount: number) => void;
  evaluateStreakOnLoad: () => { status: StreakLoadStatus; previousStreak: number };
  setPath: (pathKey: string, version: string, versesPerDay?: number, priorKnownVerseCount?: number, priorKnownDayCount?: number) => void;
  resetPathProgress: (pathKey: string) => void;
  updatePath: (pathKey: string, patch: Partial<Pick<PathProgress, "version" | "versesPerDay" | "completedDays" | "versesIntoDay">>) => void;
  setActivePath: (pathKey: string) => void;
  removeActivePath: (pathKey: string) => void;
  retireLearnedPath: (pathKey: string) => void;
  catchUpMemorized: () => void;
  catchUpPathVerses: (pathKey: string, verses: VerseSegment[]) => void;
  setPathReminder: (pathKey: string, reminder: PathReminder) => void;
  learnDayVerses: (pathKey: string, dayNumber: number, count: number) => void;
  completeTrailReview: (pathKey: string, reviewKey: string) => void;
  openPathChest: (pathKey: string, unitId: string) => void;
  completeDay: (pathKey: string, dayNumber: number) => void;
  completeBookChapter: (chapterVerses: VerseSegment[], version: string) => void;
  awardSticker: (pathKey: string) => void;
  // Dedup marker for a Mind Map chapter's own one-time completion celebration — see
  // types/index.ts's celebratedMindMapChapters and lib/useMindMapChapterCelebration.ts.
  markMindMapChapterCelebrated: (chapterId: string) => void;
  // Same, scoped to a whole book finishing — see types/index.ts's celebratedMindMapBooks.
  markMindMapBookCelebrated: (bookId: string) => void;
  recordSrsReview: (entityId: string, accuracy: number) => void;
  moveEntityToBox: (entityId: string, box: SrsBox) => void;
  saveSrsReviewRun: (run: SrsReviewRun | null) => void;
  earnShekels: (amount: number) => void;
  recordChapterReviewAccuracy: (pathKey: string, accuracy: number) => void;
  recordMasteryLevel: (key: string, level: number) => void;
  addManualMemorizedEntity: (book: string, chapter: number, startVerse: number, endVerse: number, phase: SrsPhase, version: string) => void;
  addManualMemorizedBook: (book: string, chapterVerseCounts: number[], phase: SrsPhase, version: string) => void;
  setIncludeVerseReferences: (value: boolean) => void;
  setBuildingViewEnabled: (value: boolean) => void;
  setVersePOA: (book: string, chapter: number, verseNumber: number, poa: VersePOA) => void;
  setPegSystemEnabled: (value: boolean) => void;
  markBuildingViewReviewedToday: () => void;
  toggleLocationTagLevel: (level: LocationTagLevel) => void;
  setSectionEndPegEnabled: (value: boolean) => void;
  setLocationTag: (key: string, value: string) => void;
  clearLocationTag: (key: string) => void;
  setIconTag: (key: string, iconId: string) => void;
  clearIconTag: (key: string) => void;
  recordWordStumbles: (verse: VerseSegment, wrongIndices: number[]) => void;
  setVespersHour: (hour: number | null) => void;
  dismissVespersPromptToday: () => void;
  markRankCelebrated: (index: number) => void;
  setPegMasterWord: (key: string, value: string) => void;
  clearPegMasterWord: (key: string) => void;
  upsertCustomClauseRole: (book: string, role: CustomClauseRole) => void;
  patchSessionCheckpoint: (sessionKey: string, field: string, value: number) => void;
  clearSessionCheckpoint: (sessionKey: string) => void;
  clearSessionCheckpointsWithPrefix: (prefix: string) => void;
  flagProblemVerse: (book: string, chapter: number, verseNumber: number, version: string) => void;
  clearProblemVerse: (book: string, chapter: number, verseNumber: number) => void;
  setSrsSpeakModeEnabled: (value: boolean) => void;
  setSrsPromotionThreshold: (value: number) => void;
  setRestDayOfWeek: (value: number | null) => void;
  resetProgress: () => void;
}

// The Learn settings' and built palaces' actions (store/learnSettingsActions.ts, builtPalaceActions.ts) are declared there.
export type ProgressStore = UserProgress & ProgressActions & LearnSettingsActions & BuiltPalaceActions;

// Reads the signed-in user id at save time rather than threading it through every action —
// every action runs only while signed in (AuthGate gates every route), so never null here.
// Every write also fires a best-effort sync to the server (see lib/serverStore.ts) for real
// accounts — never for LOCAL_USER_ID, which every device/origin shares the same constant id
// for, so syncing it would let different devices stomp on each other's "local" progress.
export function persist(progress: UserProgress): UserProgress {
  const userId = useAuthStore.getState().currentUserId;
  if (userId) {
    saveProgress(userId, progress);
    if (userId !== LOCAL_USER_ID) syncProgressToServer(userId, progress);
  }
  return progress;
}

export const useProgressStore = create<ProgressStore>((set, get) => ({
  ...getDefaultProgress(),
  ...createStreakActions(set, get, persist),
  ...createManualEntityActions(set, get, persist),
  ...createBuildingViewActions(set, get, persist),
  ...createVersePOAActions(set, get, persist),
  ...createLocationTagActions(set, get, persist),
  ...createBuiltPalaceActions(set, get, persist),
  ...createPegMasterListActions(set, get, persist),
  ...createCustomClauseRoleActions(set, get, persist),
  ...createSessionCheckpointActions(set, get, persist),
  ...createProblemVerseActions(set, get, persist),
  ...createReviewSettingsActions(set, get, persist),
  ...createLearnSettingsActions(set, get, persist),
  ...createPathActions(set, get, persist),
  ...createStumbleTrackingActions(set, get, persist),
  ...createVespersActions(set, get, persist),
  ...createRankActions(set, get, persist),
  ...createSrsReviewActions(set, get, persist),

  hydrate: (userId) => {
    set(loadProgress(userId));
    // Every verse learned on a path is in spaced review — restores any a range was missing.
    get().catchUpMemorized();
  },

  completeDay: (pathKey, dayNumber) => {
    const state = get();
    const existing = state.paths[pathKey];
    if (!existing) return;
    const completedDays = Math.max(existing.completedDays, dayNumber);
    // Stamped every time, not just on a real advance — see PathProgress.lastCompletedAt and
    // lib/dayRollover.ts: this is what keeps tomorrow's lesson from revealing itself as
    // "today's" the instant this one finishes, rather than only once an actual midnight passes.
    const paths = { ...state.paths, [pathKey]: { ...existing, completedDays, versesIntoDay: undefined, lastCompletedAt: new Date().toISOString() } };
    const memorizedEntities = syncMemorizedEntities(paths, state.memorizedEntities);
    set(persist({ ...state, paths, memorizedEntities }));
  },

  // Book mode's direct per-chapter graduation into SRS — called alongside completeDay, right
  // when a chapter's last learn day finishes. Independent of completeDay's
  // syncMemorizedEntities call above, which re-resolves the whole path from the local
  // chapter cache — unreliable for a whole book once the ESV storage cap evicts chapters.
  completeBookChapter: (chapterVerses, version) => {
    const state = get();
    const memorizedEntities = addChapterVersesToEntities(state.memorizedEntities, chapterVerses, version);
    set(persist({ ...state, memorizedEntities }));
  },

  awardSticker: (pathKey) => {
    const state = get();
    if (state.stickers.includes(pathKey)) return;
    set(persist({ ...state, stickers: [...state.stickers, pathKey] }));
  },

  markMindMapChapterCelebrated: (chapterId) => {
    const state = get();
    if (state.celebratedMindMapChapters.includes(chapterId)) return;
    set(persist({ ...state, celebratedMindMapChapters: [...state.celebratedMindMapChapters, chapterId] }));
  },

  markMindMapBookCelebrated: (bookId) => {
    const state = get();
    if (state.celebratedMindMapBooks.includes(bookId)) return;
    set(persist({ ...state, celebratedMindMapBooks: [...state.celebratedMindMapBooks, bookId] }));
  },

  setIncludeVerseReferences: (value) => {
    const state = get();
    set(persist({ ...state, includeVerseReferences: value }));
  },

  resetProgress: () => {
    const userId = useAuthStore.getState().currentUserId;
    const defaults = getDefaultProgress();
    if (userId) {
      clearProgress(userId);
      if (userId !== LOCAL_USER_ID) syncProgressToServer(userId, defaults);
    }
    set(defaults);
  },
}));

// Sense lines follow "Learn line by line" (lib/senseLineMode.ts): off, every verse reads as continuous text.
useProgressStore.subscribe((state) => setProseMode(state.wholeVerseLearning ?? false));
// The built-in section headings on or off (lib/sectionOverrides.ts).
useProgressStore.subscribe((state) => setBuiltInSectionsOff(state.builtInSectionsOff));
