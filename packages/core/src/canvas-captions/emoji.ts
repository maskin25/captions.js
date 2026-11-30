/**
 * Words Emoji Beat marks with an emoji on its own, lowercase. Plurals and
 * trailing punctuation are matched too ("minutes," finds "minute").
 *
 * @public
 */
export const EMOJI_KEYWORDS: Readonly<Record<string, string>> = {
  // reactions
  insane: "🤯", crazy: "🤯", unbelievable: "🤯", mind: "🤯", wow: "😮", shocking: "😱",
  secret: "🤫", funny: "😂", laugh: "😂", joke: "😂", love: "❤️", heart: "❤️",
  wrong: "❌", never: "🚫", stop: "✋", mistake: "⚠️", warning: "⚠️", danger: "⚠️",
  yes: "✅", done: "✅", perfect: "👌", easy: "👌",
  // money and growth
  money: "💰", cash: "💰", rich: "💰", dollar: "💵", price: "🏷️", free: "🆓",
  views: "👀", watch: "👀", look: "👀", viral: "🚀", growth: "📈", grow: "📈",
  tripled: "📈", doubled: "📈", double: "📈", triple: "📈", profit: "📈",
  fast: "⚡", quick: "⚡", instantly: "⚡", launch: "🚀", rocket: "🚀",
  best: "🏆", win: "🏆", winner: "🏆", champion: "🏆", goal: "🎯", target: "🎯",
  // ideas and learning
  idea: "💡", trick: "💡", tip: "💡", hack: "💡", brain: "🧠", smart: "🧠",
  learn: "🧠", learning: "🧠", language: "🗣️", book: "📚", read: "📚",
  // time
  time: "⏰", minute: "⏱️", hour: "⏰", today: "📅", sunday: "📅",
  week: "📅", morning: "🌅", night: "🌙", sleep: "😴", nap: "😴", siesta: "😴",
  // energy and feelings
  fire: "🔥", hot: "🔥", huge: "🔥", amazing: "🔥", strong: "💪", power: "💪",
  happy: "😄", sad: "😢", angry: "😡", scared: "😨", cool: "😎", party: "🎉",
  celebrate: "🎉", music: "🎵", phone: "📱", camera: "📸", video: "🎬",
  // food
  coffee: "☕", pizza: "🍕", pineapple: "🍍", egg: "🥚", ingredient: "🧂",
  salt: "🧂", butter: "🧈", cook: "🍳", cooking: "🍳", scramble: "🍳",
  creamiest: "🤤", delicious: "🤤", tasty: "🤤", eat: "🍽️", food: "🍽️",
  // numbers
  hundred: "💯", percent: "💯", million: "🤑", billion: "🤑",
};

const normalize = (word: string) =>
  word
    .toLowerCase()
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")
    .replace(/[’']s$/u, "");

/**
 * The emoji for a word: from `keywords` (default {@link EMOJI_KEYWORDS}),
 * trying the word as is and without a plural ending. `undefined` when none.
 *
 * @public
 */
export const emojiFor = (
  word: string,
  keywords: Readonly<Record<string, string>> = EMOJI_KEYWORDS,
): string | undefined => {
  const base = normalize(word);
  if (!base) return undefined;
  if (keywords[base]) return keywords[base];
  if (base.endsWith("es") && keywords[base.slice(0, -2)]) return keywords[base.slice(0, -2)];
  if (base.endsWith("s") && keywords[base.slice(0, -1)]) return keywords[base.slice(0, -1)];
  return undefined;
};
