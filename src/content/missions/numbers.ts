// Numbers and step limits shared by several missions.

/** Enough steps to read everything once, with room to spare. */
export const onePass = (size: number) => Math.max(20, size * 3);
/** Unsorted numbers that are the same on every run. */
export const scattered = (size: number) => Array.from({ length: size }, (_, i) => ((i * 37) % 1009) + 1);

/** Stone Field. */
export const TREASURE = [14, 8, 31, 5, 22, 27, 9, 18];
/** Tower Hill. */
export const TOWERS = [12, 19, 7, 25, 16, 31, 22, 28];
/** The Valley of Tombs. It must stay sorted. */
export const TOMBS = [3, 8, 12, 19, 24, 31, 40, 52, 67, 71];
/** The Twin Oases: sorted, with 22 repeated. */
export const WELLS = [4, 9, 15, 22, 22, 22, 22, 35, 41, 58];
/** The Shifting Dunes: sorted, then turned once. */
export const DUNES = [41, 52, 60, 73, 88, 6, 13, 19, 27, 34];
/** How many whole days 48 jugs last at 0 to 9 jugs a day. Drinking nothing counts as 99. */
export const RATIONS = [99, 48, 24, 16, 12, 9, 8, 6, 6, 5];
