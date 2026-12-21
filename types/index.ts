// Single source of truth for shared types — component-local, props-only types live next to their component instead.

// ---------------------------------------------------------------------------
// Verses & Bible reference data
// ---------------------------------------------------------------------------

export interface VerseSegment {
  id: string;
  text: string;
  reference: string;
  book: string;
  chapter: number;
  verseNumber: number;
  // Set only on a page FRAGMENT of a verse split across two pages — lib/chapterPagination.ts's
  // own paginateSegments, once a verse no longer has to fit a single page whole (the parchment
  // is a fixed size; packing every page as full as the word budget allows means a long verse
  // occasionally straddles the page break, its `text` here holding just this fragment's own
  // slice). How many of this verse's OWN words (lib/verseWords.ts's tokenizeVerseWords count —
  // the same unit every word-reveal drill already indexes by) come before this fragment.
  // Undefined for an ordinary whole verse, or the first fragment of a split one — every reader
  // that isn't specifically rendering a paginated page (drilling/scoring/audio, which always
  // work from real, unfragmented verses fetched directly) never sees this set at all.
  wordOffset?: number;
  // Set on a verse cut down to some of its sense lines for a Learn stage (lib/senseLineSlice.ts):
  // the first and last of the verse's own sense lines its `text` holds (0-based, inclusive).
  senseLines?: [number, number];
}

export interface WordDiffToken {
  word: string;
  correct: boolean;
}

export interface BibleBook {
  name: string;
  testament: "old" | "new";
  chapterCount: number;
  bookId: string;
}

// ---------------------------------------------------------------------------
// Memorization Paths (book/chapter/verse/topic — one lesson per verse, plus a
// final full-review day and a boss-battle day)
// ---------------------------------------------------------------------------

export type PathKind = "book" | "chapter" | "verse" | "topic";

export type DayKind =
  | "learn"
  | "chapter_review"
  | "boss_battle"
  | "section_boss_battle"
  | "weekly_review"
  | "monthly_review";

export interface ReviewStage {
  label: string;
  verses: VerseSegment[];
}

// A stretch of verses in one book — what a built palace, one of its rooms, or one of its spots holds.
export interface PalaceVerseRange {
  book: string;
  startChapter: number;
  startVerse: number;
  endChapter: number;
  endVerse: number;
}

// One spot (locus) in a built palace's room: where it is ("the fridge"), the verses there, and the
// scene the reader pictures tying them to it.
export interface BuiltLocus {
  id: string;
  name: string;
  range?: PalaceVerseRange;
  scene?: string;
  // Your own title for the verses on this spot — a way of dividing the chapter, shown beside the locus.
  title?: string;
}

export interface BuiltRoom {
  id: string;
  name: string;
  range?: PalaceVerseRange;
  // What's happening in this room, when it's tagged on a chapter.
  scene?: string;
  loci: BuiltLocus[];
}

// A memory palace the reader builds of a path in the Palace tab — a real place they know (their
// house, their school), its rooms in walking order and each room's spots.
// The experimental 3D palace tab (lib/palace3d/): rooms on a grid, joined by doors where they touch,
// and objects standing in them that can each hold a verse.
export type Palace3DRoomStyle = "atrium" | "library" | "garden" | "sanctum";
export type Palace3DObjectKind = "pedestal" | "statue" | "lantern" | "fountain" | "tree" | "chest" | "lectern" | "crystal" | "urn" | "throne" | "globe";
// How an object shows its verse in the room: its first words, its picture, or a plain glowing orb.
export type Palace3DVerseVisual = "words" | "picture" | "orb";

export interface Palace3DRoom {
  id: string;
  style: Palace3DRoomStyle;
  gridX: number;
  gridZ: number;
}

export interface Palace3DObject {
  id: string;
  roomId: string;
  kind: Palace3DObjectKind;
  // World position on the floor, in metres.
  x: number;
  z: number;
  rotation: number;
  scale: number;
  verseId?: string;
  visual: Palace3DVerseVisual;
}

export interface Palace3D {
  pathKey: string;
  rooms: Palace3DRoom[];
  objects: Palace3DObject[];
}

export interface BuiltPalace {
  id: string;
  name: string;
  pathKey: string;
  range?: PalaceVerseRange;
  // What's happening in this place, when it's tagged on a book.
  scene?: string;
  rooms: BuiltRoom[];
  createdAt: string;
}

export interface MemorizationDay {
  dayNumber: number;
  kind: DayKind;
  newVerses: VerseSegment[];
  reviewVerses: VerseSegment[];
  // Book-mode only: the chapter this day belongs to, used to group the path into
  // one-chapter-at-a-time views. Undefined for the final whole-book capstone (and for
  // every non-book path kind, which has no chapter grouping concept).
  chapterGroup?: number;
  // "learn" days (every path kind): reviewed in ReviewChain format as the very first part of
  // the lesson, so recall of recently-learned material gets checked on its own before
  // anything else. For chapter/verse/topic paths (lib/dayPlan.ts), this is just the newVerses
  // of the immediately preceding learn day. For book mode (lib/bookDayPlan.ts), it's the
  // current chapter's own verses learned so far — or, when today's chunk opens a brand new
  // chapter (so there's nothing yet learned in it), the previous chapter in full instead, so
  // the check always has real content to bridge the chapter gap with. Empty when there was no
  // preceding learn day.
  previousVerses?: VerseSegment[];
}

// A scope a location tag can be attached to (see UserProgress.locationTags) — any combination
// at once, turned on/off globally from Settings (see UserProgress.locationTagLevels).
export type LocationTagLevel = "book" | "chapter" | "pericope" | "verse";


export interface PathProgress {
  version: string;
  completedDays: number;
  // Set for "book" and "chapter" kind paths — verse/topic paths stay one verse per lesson.
  versesPerDay?: number;
  // How many of this path's own verses (array position, not a verse NUMBER — see
  // lib/dayPlan.ts's buildDayPlan) the reader already claimed to know at path-creation time
  // (GuidedPathFlow.tsx's "I've already learned some of this" step) — excluded from lesson
  // chunking entirely, so day 1 starts exactly at the next verse after them instead of
  // wherever the fixed versesPerDay grid would otherwise land. Undefined/0 for the ordinary
  // "starting from scratch" case. Set once at creation; never changes afterward.
  priorKnownVerseCount?: number;
  // ISO timestamp of the last time completeDay bumped this path's completedDays — the gate
  // behind lib/dayRollover.ts's activeDayNumber: a lesson finished today shouldn't reveal
  // tomorrow's as "today's active lesson" until an actual calendar day boundary passes, even
  // though completedDays itself (real, permanent progress) advances immediately. Undefined for
  // a path with no completion yet, or one completed before this field existed — both read as
  // "no completion today," same self-healing convention this app already uses elsewhere.
  lastCompletedAt?: string;
  // How many verses of the next lesson day are already learned — each verse is its own lesson on
  // the trail (lib/dayVerseProgress.ts). Cleared when that day completes.
  versesIntoDay?: number;
  // The trail's passage reviews finished — a pericope's or a chapter's (lib/trailStops.ts keys).
  reviewsDone?: string[];
  // The Duolingo-style path's milestone chests opened, by unit (lib/duoPath.ts).
  pathChests?: string[];
}

// ---------------------------------------------------------------------------
// Spaced Repetition (long-term review of verses that have graduated into the
// Memorized section — separate from a path's own day-to-day Review section)
// ---------------------------------------------------------------------------

// The "Sword of the Spirit" Leitner-box review system — 5 boxes, each its own fixed cadence
// (see lib/srs.ts's BOX_INTERVAL_DAYS). A review's accuracy is graded into an Again/Hard/Good/
// Easy rating (see lib/srsRating.ts) and steps the box up or down by that rating's own amount
// (see lib/srs.ts's stepBox) — a graduated move by 1 or 2 boxes, not a reset to Box 1.
export type SrsBox = 1 | 2 | 3 | 4 | 5 | 6;

export interface SRSState {
  box: SrsBox;
  lastReviewedAt: string | null;
  nextDueAt: string | null;
  // The most recent review's word-recall accuracy (0-100) — shown as the Mind Map's "last
  // review %" badge. Optional: undefined until this range's first SRS review (and for any
  // entity saved before this field existed).
  lastAccuracy?: number;
  // Each review's accuracy, oldest first, the last 20 — the passage stats graph
  // (PassageStatsSheet.tsx). Optional: reviews before this existed only left lastAccuracy.
  history?: SrsReviewResult[];
}

export interface SrsReviewResult {
  at: string;
  accuracy: number;
}

// A contiguous, gap-free run of verses within a single book+chapter that have all been
// memorized and reviewed. Scoped to one chapter — it never spans across chapters.
export interface MemorizedEntity {
  id: string;
  book: string;
  chapter: number;
  startVerse: number;
  endVerse: number;
  srs: SRSState;
  // True for verses added directly by the user (already memorized before using the app),
  // as opposed to ones derived from completed path progress. Manual entries are never
  // rebuilt/discarded by syncMemorizedEntities, since it only knows about path progress.
  manual: boolean;
  // The translation this range was actually memorized in — a book+chapter's cache slot
  // holds only one translation's text at a time (see lib/bibleContentCache.ts), and other
  // browsing/fetching can silently overwrite it with a different one, so SRS review must
  // fetch by this stored version rather than trusting whatever's currently cached there.
  version: string;
  // When its first verse was memorized (or it was added by hand), and when its latest verse joined —
  // ISO timestamps for the passage stats page. Unset on ranges saved before dates were kept.
  memorizedAt?: string;
  lastAddedAt?: string;
}

// ---------------------------------------------------------------------------
// Memory palace (Building-view mnemonics — the reader's own Loci/Peg/Who/Action
// scene per verse, and their own free-text location tags at whichever scopes
// they picked for a path)
// ---------------------------------------------------------------------------

// The reader's own Who/Action/(optional text prop) for one verse, plus the resulting scene
// sentence — either generated by Gemini (see lib/geminiScene.ts) from those fields together
// with the verse's own Loci (its own location tag, if the "verse" level is tagged for this
// path — see UserProgress.locationTags) and Peg (verse-number word), or typed by hand — see
// components/drills/VerseOrientationSummaryRep.tsx. Loci is always read fresh from
// locationTags rather than stored here. Peg starts from lib/pegSystem.ts's recommendation but
// the reader can overwrite it with their own word, so — unlike Loci — that choice IS stored
// here (pegWord); absent/blank means "use the recommendation."
export interface VersePOA {
  who: string;
  action: string;
  additionalInfo: string;
  scene: string;
  pegWord?: string;
}

// ---------------------------------------------------------------------------
// Clause roles (Understand/Orientation stage — the reader's own tags, per book)
// ---------------------------------------------------------------------------

// One reader-defined clause role (e.g. "Command", "Warning") — there is no fixed/preset
// catalog; every role is typed and colored by the reader themselves (see
// components/drills/CustomRoleEditor.tsx). `id` is stable so an edit (rename/recolor) can
// find-and-replace this exact entry rather than appending a duplicate. Tailwind needs class
// names known at build time, so the color is one of lib/verseHighlights.ts's curated
// CUSTOM_ROLE_COLOR_OPTIONS rather than a free hex value.
export interface CustomClauseRole {
  id: string;
  label: string;
  swatchClassName: string;
  washClassName: string;
  blockClassName: string;
}

// ---------------------------------------------------------------------------
// Accounts (local-only sign-in — no backend; each account's UserProgress is
// stored under its own localStorage key, see lib/storage.ts)
// ---------------------------------------------------------------------------

export interface AccountRecord {
  id: string;
  // Lowercased/trimmed for case-insensitive lookup; this is also what's shown in the UI.
  username: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Streak
// ---------------------------------------------------------------------------

export interface StreakFreezeState {
  inventory: number;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastCompletedAt: string | null;
  freeze: StreakFreezeState;
}

// When to nudge the reader about a path each day (design_handoff_path_picker → Setup step 3). Saved
// only for now — there's no notification system yet to act on it.
export type PathReminder = "morning" | "midday" | "evening" | "off";

export interface UserProgress {
  schemaVersion: number;
  streak: StreakState;
  paths: Record<string, PathProgress>;
  stickers: string[];
  // Chapter ids (Mind Map's own stable `chapter:{book}:{n}` key) whose completion celebration
  // (sound + confetti + badge pop — see lib/useMindMapChapterCelebration.ts) has already fired
  // once. Deliberately a SEPARATE array from `stickers` above: that one is modeled as "one entry
  // per completed learning PATH," rendered by StickerBook.tsx via resolvePathLabel(key) — a
  // 16-chapter book would spam 16 unrelated, unresolvable entries into that screen if chapter
  // completions were folded into it instead.
  celebratedMindMapChapters: string[];
  // Same one-time-celebration dedup as celebratedMindMapChapters above, scoped to a whole BOOK
  // finishing (see lib/useMindMapCompletionCelebration.ts) — a bigger, separate celebration tier,
  // keyed by the Mind Map's own stable `book:{name}` id.
  celebratedMindMapBooks: string[];
  // The highest rank (lib/ranks.ts, by index) whose rank-up has been celebrated — undefined until
  // first seen, when it's set to the current rank without a celebration (RankUpWatcher.tsx).
  rankCelebrated?: number;
  // The FOCUSED path — the one the Path tab and the Mind Map open on.
  activePathKey: string | null;
  // Every path the reader is currently working through, the focused one included — each keeps
  // its own day count and gets its own lesson each day (see lib/activePaths.ts). Optional for
  // profiles saved before several paths could run at once; read it through activePathKeysOf.
  activePathKeys?: string[];
  memorizedEntities: MemorizedEntity[];
  shekels: number;
  includeVerseReferences: boolean;
  // Whether the path view renders BuildingRoomView (the same lesson list as the plain view,
  // with an "add location tag" option at whichever scopes are turned on — see
  // UserProgress.locationTagLevels) instead of the plain list — see
  // components/gamification/DayPathDiagram.tsx.
  buildingViewEnabled: boolean;
  // The reader's own Who/Action/scene for a verse (see VersePOA above), keyed by
  // lib/verseKey.ts's verseKey — shown as that verse's DayCircle icon (alongside its room
  // item).
  versePOA: Record<string, VersePOA>;
  // Which scopes get an "add location tag" option at all — any combination of book/chapter/
  // pericope/verse, turned on/off globally from Settings > Advanced > Memory Palace Tags (see
  // components/gamification/MemoryPalaceTagLevelToggles.tsx), applying everywhere a tag can
  // show up: a Mind Map node's own tag badge (book/chapter/pericope — see
  // MindMapNodeCard.tsx), and the Building path view's per-scope fields (BuildingRoomView.tsx,
  // book/chapter/pericope/verse). Optional (rather than bumped in alongside a schema version)
  // so an existing saved profile missing it just falls back to `[]` (no scopes tagged) at
  // every read site, the same self-healing convention srsPromotionThreshold above already
  // uses — never requires wiping progress.
  locationTagLevels?: LocationTagLevel[];
  // The reader's own free-text location tags, keyed by lib/locationTags.ts's locationTagKey —
  // one flat map covering every scope (book/chapter/pericope/verse), no predefined
  // suggestions of any kind. A scope with no entry here yet just shows an "add location tag"
  // option instead of a tag; a verse reached before its own tag is set just proceeds with no
  // Loci context in Visualize.
  locationTags: Record<string, string>;
  // A dual-coding companion to locationTags above — one small icon (a Lucide icon id, see
  // lib/verseIcons.ts) per verse, keyed the same way (lib/locationTags.ts's locationTagKey,
  // "verse" scope only). Shown as a margin glyph in the same slot as the loci/peg markers
  // (see ChapterVerseRun.tsx) and as the tap target in IconTagField.tsx.
  iconTags: Record<string, string>;
  // The memory palaces the reader builds in the Palace tab (lib/builtPalaces.ts) — a real place they
  // know, its rooms and the spots in each, with verse ranges assigned as they go. Undefined (the
  // default) is none yet.
  builtPalaces?: BuiltPalace[];
  // The experimental 3D palaces, one per path.
  palaces3d?: Record<string, Palace3D>;
  // The reader's own Master Peg List — one word per NUMBER (0-99, zero-padded key — see
  // lib/pegSystem.ts's pegMasterListKey), not per scope: unlike locationTags, this is the same
  // single flat map whether it's edited from the Master Peg List settings page
  // (app/profile/peg-list/page.tsx) or inline from any PegTagField.tsx chip in a path view — an
  // edit either place changes that number's word everywhere it's used. A number with no entry
  // here falls back to lib/pegSystem.ts's own Major-System recommendation (see resolvePegWord).
  pegMasterList: Record<string, string>;
  // Whether the Major/peg number-to-consonant system (see lib/pegSystem.ts) is on — when it
  // is, Visualize pre-fills an editable peg-word field for the verse number alongside the
  // reader's own POA (the reader's own choice IS written back into it — see VersePOA.pegWord),
  // and a short "Learn the system" overview/quiz plus the Master Peg List (pegMasterList
  // above) become available from Profile — including the Memory Palace tag view, where it
  // shows an editable PegTagField right next to every location tag spot the reader picked.
  pegSystemEnabled: boolean;
  // When true (and "pericope" is one of locationTagLevels above and pegSystemEnabled is on),
  // each pericope card's header shows a SECOND peg chip pegged to the section's own last verse
  // number, alongside the usual one pegged to its first verse. A global setting (Settings >
  // Advanced > Memory Palace Tags), same self-healing `?? false` convention as
  // srsPromotionThreshold above.
  sectionEndPegEnabled?: boolean;
  // The last calendar date (YYYY-MM-DD, local) a Building-view chapter review was shown —
  // gates DailyChapterReviewGate.tsx to at most once per day per the reader's own clock,
  // not tied to any specific path/chapter.
  buildingViewLastReviewDate: string | null;
  // Best chapter-review word-recall accuracy ever recorded per pathKey (a "chapter_review"
  // day's ReviewChain score) — 0-100.
  chapterReviewBestAccuracy: Record<string, number>;
  // Best accuracy (0-100) ever recorded reviewing a memorized entity in SRS, keyed by
  // MemorizedEntity.id — shown when picking among due verse groups, same convention as
  // chapterReviewBestAccuracy above.
  srsBestAccuracy: Record<string, number>;
  // Resume points for in-progress lessons/SRS reviews, keyed by a session id (e.g. a
  // "pathKey:dayNumber" day, or "srs:entityId"). Each session's checkpoint is a small map of
  // named indices (e.g. verseIndex, phaseIndex) written on every change so leaving mid-way —
  // by any means, not just a clean exit — resumes at the same point instead of restarting.
  sessionCheckpoints: Record<string, Record<string, number>>;
  // Highest Mastery Mode level (1-5) ever cleared per passage, keyed by
  // `${pathKey}|${version}` (see lib/masteryMode.ts) — Mastery Mode runs on any arbitrary
  // verse/chapter/book selection, not just tracked SRS entities, so this can't reuse
  // MemorizedEntity ids the way chapterReviewBestAccuracy reuses pathKey.
  masteryLevels: Record<string, number>;
  // The reader's own clause roles for the Understand/Orientation stage, keyed by Bible book
  // name — see CustomClauseRole above. Scoped per book (not per verse/chapter) so a role
  // defined once while working through a book keeps showing up as a quick-select option for
  // every later lesson in that same book, without redefining it each time.
  customClauseRoles: Record<string, CustomClauseRole[]>;
  // Whether SRS review's own verse-recall step is driven by speaking the verse aloud (see
  // components/drills/FirstLetterSpeakRep.tsx / lib/useFirstLetterSpeaking.ts) instead of
  // typing its first letters (FirstLetterTypeRep.tsx) — both reveal the same way, word by
  // word, one by keystroke and one by recognized speech. Off (typing) by default, matching
  // every other stage in this app defaulting to the option that needs no microphone.
  srsSpeakModeEnabled: boolean;
  // User-configurable override for lib/srs.ts's PROMOTION_ACCURACY_THRESHOLD default (90) —
  // how high an SRS review's accuracy must be to promote a box instead of dropping back to
  // Box 1. Optional (rather than bumped in alongside a schema version) so an existing saved
  // profile missing it just falls back to that same default at every read site, the same
  // self-healing convention SRSState.box already uses — never requires wiping progress.
  srsPromotionThreshold?: number;
  // Each path's daily reminder choice, by path key (see PathReminder) — optional, healing to {}.
  pathReminders?: Record<string, PathReminder>;
  // Every individual verse the reader had to explicitly reveal a letter for during its most
  // recent SRS review (see VerseAccuracy.neededHint in lib/verseAccuracyBreakdown.ts), keyed
  // by lib/verseKey.ts's verseKey — a standing "needs extra practice" list (see
  // components/gamification/
  // ProblemVersesBin.tsx). A multi-verse SRS entity is judged per verse, not as a whole, so
  // one weak verse in an otherwise-strong group still lands here. A verse leaves this list
  // either by scoring PROMOTION_ACCURACY_THRESHOLD or higher (lib/srs.ts) on a later SRS
  // review, or by fully relearning it (components/gamification/RelearnSession.tsx) — a
  // review that lands strictly between the two thresholds changes nothing either way.
  problemVerses: Record<string, ProblemVerseEntry>;
  // The Mind Map's SRS review run left part-way (see lib/useSrsReviewRun.ts), so it can be picked
  // up again. Optional: absent on profiles saved before this existed, and once a run finishes.
  srsReviewRun?: SrsReviewRun | null;
  // Cumulative per-word miss counts — in spaced review and in Learn drills alike
  // (lib/useStumbleRecorder.ts) — keyed by lib/verseKey.ts's verseKey — see
  // lib/stumbleTracking.ts. Its first word's count is the stats' First words tab (lib/struggles.ts). Powers the Stumble Map heat-map view (surfaced from
  // ProblemVersesBin.tsx): which exact words in a verse are the reader's actual weak points,
  // not just which whole verses. Grows across every review, never resets — a word that was
  // hard once but has since improved fades relative to a currently weak one rather than
  // staying permanently flagged.
  wordStumbleCounts: Record<string, number[]>;
  // Whether a Learn day's "Understand" stage (clause tagging — see VerseOrientationRep) runs
  // at all. Off skips straight to Visualize (orientation_summary) — every later stage already
  // tolerates empty wordAnnotations, the same as an entity that simply never got tagged.
  understandStageEnabled: boolean;
  // Whether a Learn day's "Visualize" stage (Loci/Peg + Who/Action/scene — see
  // VerseOrientationSummaryRep) runs at all. Off skips straight to each verse's own Rhythm
  // stage — every later stage/component already tolerates a verse with no versePOA saved for
  // it, the same as one simply never visualized.
  visualizeStageEnabled: boolean;
  // Whether each verse's "Write First Letter" stage (the handwriting-recognition canvas —
  // see DrawFirstLetterRep) runs during Learn. Off skips straight from Rhythm (or Listen, if
  // Rhythm itself is off — see rhythmStageEnabled) to the Speak (first-letter hint) stage for
  // every verse that day.
  writeFirstLetterStageEnabled: boolean;
  // Whether each verse's own "Rhythm" stage (tap-through-the-words pacing drill) runs during
  // Learn, before the verse's sense-line stages (lib/learnSteps.ts) — optional, off by default.
  rhythmStageEnabled: boolean;
  // Learn each verse whole instead of sense line by sense line (lib/learnSteps.ts) — the same
  // stages, run once over the full verse. Undefined (the default) is line by line.
  wholeVerseLearning?: boolean;
  // Learn each verse with the say-it ladder (lib/sayLadder.ts) instead of the stages above.
  // Undefined (the default) is on.
  sayLadderLearning?: boolean;
  // Whether lessons and reviews use a palace built in the Palace tab: the "Your palace" step and
  // the tag showing a verse's spot. Undefined (the default) is off.
  palaceInLessons?: boolean;
  // The built-in section headings turned off: every chapter is one section (lib/sectionOverrides.ts).
  builtInSectionsOff?: boolean;
  // Whether the Last letters stage (type the first letters with each word's last letter showing)
  // runs during Learn (lib/learnSteps.ts). Undefined (the default) is on.
  lastLettersStageEnabled?: boolean;
  // Whether a Learn lesson closes with the Pray stage (lib/learnSteps.ts). Undefined (the
  // default) is off.
  prayStageEnabled?: boolean;
  // The end-of-verse challenges (lib/learnSteps.ts): first letters against the clock, saying the
  // verse while holding a number and color in mind, and first letters with math breaks between
  // sense lines. Undefined (the default) is on.
  timedTypeStageEnabled?: boolean;
  payloadStageEnabled?: boolean;
  mathBreakStageEnabled?: boolean;
  // Whether every drill shows the last sense line of the verse before, above the reference
  // (LessonPageCard.tsx). Undefined (the default) is shown.
  previousLineShown?: boolean;
  // The reader's own weekly day off (0 = Sunday ... 6 = Saturday), or null for no rest day
  // set (the default — every day behaves as it always has). On that calendar day: a lapse in
  // streakActions.ts's evaluateStreakOnLoad that would otherwise cost the streak is forgiven
  // instead of spending a freeze or resetting it, and lib/srs.ts's scheduleReview never lands
  // a fresh review's next due date exactly on it (pushed a day later instead) — so neither the
  // streak nor the SRS queue pressures the reader to show up on their own chosen day off.
  restDayOfWeek: number | null;
  // The reader's own local wind-down hour (0-23), or null for off (the default) — Home offers
  // to switch into Vespers mode (components/gamification/VespersView.tsx) once the local
  // clock reaches this hour, same optional-scheduling convention as restDayOfWeek above.
  vespersHour: number | null;
  // Date key (see lib/dateKey.ts's todayDateKey) of the last time the reader dismissed the
  // Vespers prompt with "Not tonight" — stops it re-offering again the same calendar day;
  // self-clears the next day since it's compared against, not decremented.
  vespersPromptDismissedDate: string | null;
  // The overhaul's verse library (see store/libraryActions.ts).
  library: LibraryState;
}

// One verse flagged into the Problem Verses bin — see UserProgress.problemVerses above for
// the two ways out (a later strong review, or fully relearning it).
// Where an unfinished Mind Map SRS review run stopped: the ranges it walks, which one it was on,
// and how far into that range's first-letter typing (its next word, and the words missed so far).
export interface SrsReviewRun {
  entityIds: string[];
  index: number;
  wordIndex: number;
  wrongWordIndices: number[];
}

export interface ProblemVerseEntry {
  book: string;
  chapter: number;
  verseNumber: number;
  // Which translation to relearn it in — the entity's own version at the time it was flagged.
  version: string;
  // ISO timestamp of the review that (most recently) flagged this verse.
  flaggedAt: string;
}

// ---- Overhaul: the verse library ----

// A verse position inside a book.
export interface VerseRef {
  chapter: number;
  verse: number;
}

// A passage the reader added. Verses are learned in order from `start`; `learnedCount` of them
// are known. `srs` is set once the first verse is learned and covers every learned verse.
export interface LibraryPassage {
  id: string;
  book: string;
  version: string;
  start: VerseRef;
  end: VerseRef;
  verseCount: number;
  learnedCount: number;
  srs: SRSState | null;
  lastAccuracy: number | null;
  addedAt: string;
  // Each verse's "chapter:verse" and word count, in order — filled in once the text has loaded.
  verseWords?: [string, number][];
}

export interface LibraryState {
  passages: LibraryPassage[];
  // The passage the Home "Your new verse" card draws from.
  currentId: string | null;
  // Points earned per local day (YYYY-MM-DD): 1 per correct letter, 10 per verse learned.
  pointsByDay: Record<string, number>;
  dailyGoal: number;
  // Settings (missing on libraries saved before they existed — see lib/librarySettings.ts).
  version?: string;
  versesPerDay?: number;
  // New verses learned per local day, for the verses-per-day goal.
  versesByDay?: Record<string, number>;
}
