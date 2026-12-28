/** The opening tale of each land. Every story hides the idea its topic teaches. */
export type Story = { /** Won by completing the land. */ seal: string; beats: [string, string, string] };

/** The story behind the whole hunt. */
export const TALE = "Isolde Marr mapped the whole world, then locked her treasure in the last citadel. Fifteen seals open the vault, one hidden in each land on the road.";

/** Each land's seal, and its opening story in three parts. */
export const STORIES: Record<string, Story> = {
  "array-kingdom": {
    seal: "The Stone Seal",
    beats: [
      "Your boat lands in a kingdom where everything stands in line. The houses do, and the towers do. Even the graves are numbered, starting from zero.",
      "Isolde buried the first seal here. Her note gives only a number carved on a stone, not where that stone is.",
      "The Stone King has watched the rows for a hundred years. Learn to walk them, and he may let you pass.",
    ],
  },
  "search-desert": {
    seal: "The Sun Seal",
    beats: [
      "The road ends in sand. A thousand sealed tombs stand in order, from the smallest number to the largest.",
      "Khepri the scarab began opening them one by one before you were born. He is still on the first row.",
      "Nefru the sphinx offers you ten torches. Ten is enough, she says, if every tomb you open tells you where not to look.",
    ],
  },
  "sorting-volcano": {
    seal: "The Ember Seal",
    beats: [
      "The mountain is angry. For ages its smiths laid the fire stones in order, and it slept. Then an earthquake mixed them up.",
      "Each smith swears by a different way to put them back. Some ways take an afternoon. Others take a year.",
      "The lava is rising, so you don't have a year. The seal glows beneath the last stone to be set in place.",
    ],
  },
  "string-woods": {
    seal: "The Whispering Seal",
    beats: [
      "The trees here speak in letters. Walk one way and they spell a warning. Walk back and some of them spell the same thing.",
      "Isolde hid her words inside longer words, sure that nobody would have the patience to read the whole forest.",
      "The owls trade in riddles: which words are mirrors, and which are only the same letters shuffled?",
    ],
  },
  "linked-list-riverlands": {
    seal: "The River Seal",
    beats: [
      "There are no roads across the Riverlands, only stones. Each stone has an arrow pointing to the next, and nothing else.",
      "The ferryman lost a stone last spring. Everything beyond it was lost too, because nobody else knew the way.",
      "Follow the arrows, mend the chain, and beware the whirlpool where the path leads back into itself.",
    ],
  },
  "stack-fortress": {
    seal: "The Iron Seal",
    beats: [
      "The garrison piles its shields in one tall tower. The last one laid down is the first one picked up, and no soldier may break that rule.",
      "The seal was laid down first. It has been at the very bottom ever since.",
      "The gates open in pairs. Close them in the wrong order and the whole fortress locks itself, with you inside.",
    ],
  },
  "queue-city": {
    seal: "The Market Seal",
    beats: [
      "At the gates of Queue City, nobody pushes. Whoever came first goes first, merchant and prince alike.",
      "The seal is sold once a day to the person at the front. The line is long, and it bends around the city and back.",
      "Only the hospital breaks the rule. There, the one in the most danger is always next.",
    ],
  },
  "hash-harbour": {
    seal: "The Harbour Seal",
    beats: [
      "Ten thousand crates come ashore each day, yet the harbour master finds any of them in one step.",
      "She doesn't search. She reads the name on the crate, does a small sum, and the answer is the number of the warehouse.",
      "One night two crates got the same number. Isolde's was one of them.",
    ],
  },
  "recursion-mountains": {
    seal: "The Echo Seal",
    beats: [
      "Shout into the cave and a smaller voice repeats you. Inside it is a smaller one, and inside that, another.",
      "Climbers who forgot to say when to stop are still up there, still calling.",
      "The seal lies with the very last echo. To reach it, trust that the smaller voice knows its part.",
    ],
  },
  "tree-kingdom": {
    seal: "The Root Seal",
    beats: [
      "The whole kingdom grows from one root. Every branch splits, and every village hangs from exactly one branch above it.",
      "The queen asks for a count of her people. Her messengers keep visiting the same village twice.",
      "Isolde left the seal on a leaf. There are many leaves, and only one good way to visit them all.",
    ],
  },
  "trie-grove": {
    seal: "The Letter Seal",
    beats: [
      "In the oldest grove, words grow. Every branch is a letter, and words that begin alike share the same trunk.",
      "Say the start of a word and the grove finishes it for you. It has learnt every name ever spoken here.",
      "One name was carved and then hidden. Find where Isolde's branch leaves the others.",
    ],
  },
  "graph-empire": {
    seal: "The Road Seal",
    beats: [
      "Every road in the empire leads to every other, sooner or later. That is how travellers get lost.",
      "The emperor's couriers mark each town they pass. Those who forgot went round the same three towns until winter.",
      "Bandits hold the short road and tolls guard the cheap one. The seal goes to whoever proves the best route.",
    ],
  },
  "dynamic-programming-kingdom": {
    seal: "The Memory Seal",
    beats: [
      "The palace scholars never solve the same problem twice. Every answer is written on a floor tile, and there it stays.",
      "The old king mocked the habit. He worked out the same sum all his life, and never finished it.",
      "The vault asks one enormous question. The tiles already hold every small answer you need.",
    ],
  },
  "greedy-kingdom": {
    seal: "The Golden Seal",
    beats: [
      "In the Coin Hills, you may only take what is in front of you, and you may never put it back.",
      "Most travellers grab the biggest coin and leave rich. Some grab it and find they needed two smaller ones.",
      "The Golden Judge guards the seal. She will ask not what you took, but why it was safe to take it.",
    ],
  },
  "bit-lighthouse": {
    seal: "The Lantern Seal",
    beats: [
      "On the north shore, a keeper talks to ships with a row of lanterns. Each is lit or dark, and there is nothing in between.",
      "With eight lanterns she can send any number from 0 to 255. Flip one, and the message changes completely.",
      "Every signal in her logbook was sent twice, except one. That one came from Isolde.",
    ],
  },
  "complexity-citadel": {
    seal: "Isolde's treasure",
    beats: [
      "The last road climbs to the citadel. Fifteen seals fit fifteen locks, and the door begins to turn.",
      "Its towers never stop growing. One adds a single floor each year. Another doubles, and has already passed the clouds.",
      "Isolde left one question on the door: when the world grows a thousand times larger, will your way still work?",
    ],
  },
};

/** Who asks for help in each land. */
export const LOCALS: Record<string, string> = {
  "array-kingdom": "Mara, keeper of the rows", "search-desert": "Nefru the sphinx", "sorting-volcano": "Old Brakka the smith", "string-woods": "Olla, the oldest owl",
  "linked-list-riverlands": "Tam the ferryman", "stack-fortress": "Captain Hild", "queue-city": "Ivo the gatekeeper", "hash-harbour": "Runa from the harbour office",
  "recursion-mountains": "Yuki, mountain guide", "tree-kingdom": "The queen's gardener", "trie-grove": "Fern, keeper of names", "graph-empire": "The imperial courier",
  "dynamic-programming-kingdom": "The archivist", "greedy-kingdom": "Dorin the money changer", "bit-lighthouse": "Sela, keeper of the light", "complexity-citadel": "The last clerk",
};
