// Learning one new verse: type it with help, then from memory, then add it onto the verses
// before it and type the whole passage from memory. From-memory rounds need one clean run.
export interface LearnRound {
  title: string;
  sub: string;
  scope: "verse" | "passage";
  showAhead: (index: number) => boolean;
  mustBePerfect: boolean;
}

export function learnRounds(previousLabel: string | null): LearnRound[] {
  const rounds: LearnRound[] = [
    { title: "Type along", sub: "Type the first letter of each word.", scope: "verse", showAhead: () => true, mustBePerfect: false },
    { title: "Fill the gaps", sub: "Every other word is hidden.", scope: "verse", showAhead: (index) => index % 2 === 0, mustBePerfect: false },
    { title: "From memory", sub: "One clean run to move on.", scope: "verse", showAhead: () => false, mustBePerfect: true },
  ];
  if (previousLabel) {
    rounds.push({ title: `Add it to ${previousLabel}`, sub: "The whole passage, from memory.", scope: "passage", showAhead: () => false, mustBePerfect: true });
  }
  return rounds;
}
