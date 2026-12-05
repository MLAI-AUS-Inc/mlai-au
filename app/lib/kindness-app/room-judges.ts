// Semi-final judges by pitch room, from the organisers' judging sheet.
// Update this list if organisers move a judge to another room.
export const ROOM_JUDGES: Record<string, readonly string[]> = {
  "Room A": ["Rodger Liang", "Dr Sam Donegan", "Andrew Scott"],
  "Room B": ["Juan Ossa-Moreno", "Varun", "Brenden (UTS)"],
  "Room C": ["John", "Jeremy", "Daniel (Autohand)"],
  "Room D": ["MaYa", "Sajjad", "Daniel", "Susan Toby"],
  "Room E": ["Krisha", "Theo Adis", "Samantha Woodward"],
  "Room F": ["Elsa Tsia", "Shraey Bhatia", "Tung"],
};

export function roomJudges(roomName: string | null | undefined): readonly string[] {
  return (roomName && ROOM_JUDGES[roomName.trim()]) || [];
}

/** "A, B and C" */
export function judgeList(names: readonly string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
