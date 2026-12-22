// Learning one new verse: type it with help, then from memory, then blank like a review, then add
// it onto the verses before it and type the whole passage blank, like a review. From memory and
// Blank must be perfect; adding it on needs ADD_PASS_MARK.
export const ADD_PASS_MARK = 95;

export interface LearnRound {
  title: string;
  sub: string;
  scope: "verse" | "passage";
  showAhead: (index: number) => boolean;
  // "box": a blank box for each word ahead; "none": nothing ahead at all (like a review).
  hiddenAhead: "box" | "none";
  // "review": a wrong letter doesn't reveal the word, and the running score shows.
  mode: "learn" | "review";
  // The score needed to move on, or null for none.
  passMark: number | null;
}

export function learnRounds(previousLabel: string | null): LearnRound[] {
  const rounds: LearnRound[] = [
    {
      title: "Type along",
      sub: "Type the first letter of each word.",
      scope: "verse",
      showAhead: () => true,
      hiddenAhead: "box",
      mode: "learn",
      passMark: null,
    },
    {
      title: "Fill the gaps",
      sub: "Every other word is hidden.",
      scope: "verse",
      showAhead: (index) => index % 2 === 0,
      hiddenAhead: "box",
      mode: "learn",
      passMark: null,
    },
    {
      title: "From memory",
      sub: "One clean run to move on.",
      scope: "verse",
      showAhead: () => false,
      hiddenAhead: "box",
      mode: "learn",
      passMark: 100,
    },
    {
      title: "Blank",
      sub: "Nothing shown. One clean run to move on.",
      scope: "verse",
      showAhead: () => false,
      hiddenAhead: "none",
      mode: "review",
      passMark: 100,
    },
  ];
  if (previousLabel) {
    rounds.push({
      title: `Add it to ${previousLabel}`,
      sub: `The whole passage, blank. ${ADD_PASS_MARK}% to move on.`,
      scope: "passage",
      showAhead: () => false,
      hiddenAhead: "none",
      mode: "review",
      passMark: ADD_PASS_MARK,
    });
  }
  return rounds;
}
