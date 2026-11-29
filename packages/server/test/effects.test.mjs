// Effects: what an effect sees, custom effects, and per-effect options.
// Run after building core: node test/effects.test.mjs
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import Konva from "konva";
import "../dist/render/skia.js"; // Konva on skia-canvas, CPU only (as in the CLI)
import {
  createBackdropSampler,
  emojiFor,
  getPreset,
  keywordEmphasis,
  measureLoudness,
  registerEffect,
  renderFrame,
} from "captions.js";

const size = [540, 960];
const stage = new Konva.Stage({ width: size[0], height: size[1] });
const layer = new Konva.Layer();
stage.add(layer);
const captions = ["one", "two", "three", "four"].map((word, i) => ({ word, startTime: i, endTime: i + 0.9 }));
const render = (settings, time) => {
  layer.destroyChildren();
  renderFrame(settings, undefined, captions, time, size, layer, size[1] / 480);
  layer.draw();
};
const hash = async () => createHash("sha1").update(await layer.getNativeCanvasElement().toBuffer("raw")).digest("hex");
const classic = getPreset("Classic").captionsSettings;

// the context: every word with its state, line, progress and elapsed time
{
  let seen;
  registerEffect("spy", { apply: (context) => (seen = context) });
  render({ ...classic, animation: "spy" }, 1.45);
  assert.deepEqual(seen.words.map((w) => w.state), ["past", "active", "future", "future"]);
  assert.deepEqual(seen.words.map((w) => w.index), [0, 1, 2, 3]);
  assert.equal(seen.active.caption.word, "two");
  assert.ok(Math.abs(seen.active.elapsed - 0.45) < 1e-9);
  assert.ok(Math.abs(seen.words[1].progress - 0.5) < 1e-9);
  assert.equal(seen.words[0].progress, 1);
  assert.equal(seen.words[3].progress, 0);
  assert.ok(seen.words[3].elapsed < 0);
  assert.equal(seen.lines.length, Math.max(...seen.words.map((w) => w.line)) + 1);
  assert.ok(seen.words.every((w) => w.text.getClassName() === "Text"));
  assert.ok(seen.width > 0 && seen.height > 0 && seen.scale === 2);
  assert.deepEqual(seen.options, {});
  console.log("ok   effects see every word with state, line, progress and time");
}

// a custom effect that uses all words: future words fade
{
  registerEffect("fade-future", {
    apply: ({ words }) => words.forEach((w) => w.state === "future" && w.text.opacity(0.3)),
  });
  render(classic, 1.45);
  const plain = await hash();
  render({ ...classic, animation: "fade-future" }, 1.45);
  assert.notEqual(await hash(), plain);
  assert.ok(layer.find("Text").filter((t) => t.opacity() === 0.3).length === 2);
  console.log("ok   registerEffect adds an effect that animation can name");
}

// options: defaults equal today's look; a changed option changes the frame
{
  const karaoke = getPreset("Karaoke").captionsSettings; // bounce
  render(karaoke, 1.45);
  const plain = await hash();
  render({ ...karaoke, animationOptions: { bounceScale: 0.3, bounceAttack: 0.15 } }, 1.45);
  assert.equal(await hash(), plain, "explicit defaults changed the frame");
  render({ ...karaoke, animationOptions: { bounceScale: 0.6 } }, 1.45);
  assert.notEqual(await hash(), plain, "bounceScale had no effect");
  render({ ...karaoke, animationOptions: { bounceScale: "big" } }, 1.45);
  assert.equal(await hash(), plain, "a non-number option is not ignored");
  console.log("ok   animationOptions: defaults keep the look, values change it");
}

// unknown effect names draw the words without animation
{
  render({ ...classic, animation: "no-such-effect" }, 1.45);
  const unknown = await hash();
  render({ ...classic, animation: "none" }, 1.45);
  assert.equal(unknown, await hash());
  assert.throws(() => registerEffect("", { apply() {} }), /needs a name/);
  console.log("ok   unknown animation names fall back to none");
}

// renderFrame: the options object and the deprecated positional form draw the
// same frame; the options form defaults scale to height / 480
{
  const karaoke = getPreset("Karaoke").captionsSettings;
  render(karaoke, 1.45);
  const positional = await hash();
  layer.destroyChildren();
  renderFrame({ settings: karaoke, captions, time: 1.45, size, layer });
  layer.draw();
  assert.equal(await hash(), positional);
  console.log("ok   renderFrame options object matches the positional form");
}

// 2.0 styles: behaviour that a golden frame would not explain
{
  const words = () => layer.find("Text").filter((t) => !t.hasName("decoration"));
  const decorations = () => layer.find("Text").filter((t) => t.hasName("decoration"));
  const byWord = (w) => words().find((t) => t.text().trim().toLowerCase() === w);

  // Spring Pop: unspoken words are hidden; the spring overshoots, then settles
  const springPop = getPreset("Spring Pop").captionsSettings;
  render(springPop, 1.1);
  assert.equal(byWord("three").opacity(), 0, "a future word is visible");
  assert.equal(byWord("one").scaleX(), 1, "a settled word is not at scale 1");
  const scales = [1.05, 1.15, 1.25, 1.4, 2.5].map((t) => (render(springPop, t), byWord("two").scaleX()));
  assert.ok(Math.max(...scales) > 1.04, `no overshoot: ${scales}`);
  assert.ok(Math.abs(scales.at(-1) - 1) < 0.01, `does not settle: ${scales}`);

  // Highlight Sweep: the plate behind the spoken word grows with the word
  const sweepPreset = getPreset("Highlight Sweep").captionsSettings;
  const plate = (t) => (render(sweepPreset, t), layer.find("Rect")[0]?.width() ?? 0);
  const [early, late] = [plate(1.05), plate(1.6)];
  assert.ok(early > 0 && late > early, `plate does not grow: ${early} → ${late}`);
  assert.equal(plate(0.95), 0, "a plate between words");

  // Neon Bloom: unlit words have no glow; lit words get three named copies
  const neonPreset = getPreset("Neon Bloom").captionsSettings;
  render(neonPreset, 1.45);
  assert.equal(decorations().length, 2 * 3, "glow copies for the two lit words");
  assert.equal(words().length, 4, "decorations counted as words");
  render(neonPreset, 1.45);
  const neon = await hash();
  render(neonPreset, 1.45);
  assert.equal(await hash(), neon, "neon frames are not reproducible");

  // Hard Extrude: every word has a side; the spoken word's face rises
  const extrudePreset = getPreset("Hard Extrude").captionsSettings;
  render({ ...extrudePreset, animationOptions: { extrudeLift: 0 } }, 1.45);
  const flatY = byWord("two").y();
  assert.ok(decorations().length >= 4 * 3, "too few side copies");
  render(extrudePreset, 1.45);
  assert.ok(byWord("two").y() < flatY, "the spoken word does not rise");
  console.log("ok   Spring Pop, Highlight Sweep, Neon Bloom and Hard Extrude behave as described");
  // Karaoke Fill: the spoken word fills from the left; spoken words stay filled
  const karaoke = getPreset("Karaoke Fill").captionsSettings;
  const fill = (t) => (render(karaoke, t), layer.find("Group").find((g) => g.hasName("decoration"))?.clipWidth() ?? 0);
  const [quarter, half] = [fill(1.225), fill(1.45)];
  assert.ok(quarter > 0 && Math.abs(half / quarter - 2) < 0.15, `fill does not follow progress: ${quarter} → ${half}`);
  assert.equal(byWord("one").fill(), karaoke.style.highlightColor, "a spoken word is not filled");
  assert.equal(byWord("two").fill(), karaoke.style.font.fontColor, "the spoken word's base is filled");
  assert.equal(byWord("three").fill(), karaoke.style.font.fontColor, "a future word is filled");
  assert.equal(fill(0.95), 0, "a fill between words");

  // Gradient Wave: one band across all words, moving with time
  const wave = getPreset("Gradient Wave").captionsSettings;
  const bandStart = (t, w) => {
    render(wave, t);
    const text = byWord(w);
    return text.fillLinearGradientStartPoint().x + text.x() + text.parent.x();
  };
  assert.ok(Math.abs(bandStart(1.45, "one") - bandStart(1.45, "four")) < 1e-6, "the band is not continuous");
  assert.notEqual(bandStart(1.45, "one"), bandStart(1.6, "one"), "the band does not move");
  render(wave, 1.45);
  assert.equal(byWord("one").fillPriority(), "linear-gradient");
  assert.equal(byWord("four").opacity(), 0.6, "a future word is not dimmed");

  // Pill: one fully rounded plate per line; words turn dark as spoken
  const pillPreset = getPreset("Pill").captionsSettings;
  render(pillPreset, 2.45);
  const plates = layer.find("Rect").filter((r) => r.hasName("decoration"));
  const lineCount = new Set(words().map((t) => t.parent)).size;
  assert.equal(plates.length, lineCount, "not one plate per line");
  for (const r of plates) assert.equal(r.cornerRadius(), r.height() / 2, "a plate is not a pill");
  assert.equal(byWord("one").fill(), pillPreset.style.highlightColor, "a spoken word is not dark");
  assert.equal(byWord("four").fill(), pillPreset.style.font.fontColor, "a future word is not grey");

  // Chroma Glitch: two passes per word that jump apart, then settle
  const chroma = getPreset("Chroma Glitch").captionsSettings;
  const spread = (t) => {
    render(chroma, t);
    const two = byWord("two");
    const passes = decorations().filter((d) => d.text() === two.text());
    return Math.max(...passes.map((d) => Math.abs(d.x() - two.x())));
  };
  render(chroma, 1.45);
  assert.equal(decorations().length, 4 * 2, "two passes per word");
  const [burst, rest] = [spread(1.01), spread(1.45)];
  assert.ok(burst > rest * 1.5, `no glitch burst: ${burst} vs ${rest}`);
  render(chroma, 1.02);
  const glitched = await hash();
  render(chroma, 1.02);
  assert.equal(await hash(), glitched, "glitch frames are not reproducible");
  console.log("ok   Karaoke Fill, Gradient Wave, Pill and Chroma Glitch behave as described");
  // Typewriter: letters appear as the word is spoken, with a caret after them
  const typing = getPreset("Typewriter").captionsSettings;
  const typed = (t) => (render(typing, t), words()[2].text().trim());
  assert.equal((render(typing, 1.45), byWord("three").opacity()), 0, "a future word is visible");
  const firstLetters = typed(2.02);
  assert.ok(firstLetters.length > 0 && firstLetters.length < 5, `not typing: "${firstLetters}"`);
  assert.equal(typed(2.6), "three", "the word is not fully typed");
  render(typing, 2.1);
  const caret = layer.find("Rect").filter((r) => r.hasName("decoration"));
  assert.equal(caret.length, 1, "no caret while typing");
  const three = words()[2];
  assert.ok(caret[0].x() > three.x() + three.width() - 1, "the caret is not after the letters");

  // Sticker Tape: one tilted strip per word; the spoken strip is highlighted
  const stickerPreset = getPreset("Sticker Tape").captionsSettings;
  render(stickerPreset, 1.45);
  const strips = layer.find("Rect").filter((r) => r.hasName("decoration"));
  assert.equal(strips.length, 4, "not one strip per word");
  assert.ok(strips.some((r) => r.rotation() !== 0), "no tilt");
  assert.equal(strips.filter((r) => r.fill() === stickerPreset.style.highlightColor).length, 1, "not one highlighted strip");
  const angles = strips.map((r) => r.rotation()).sort();
  render(stickerPreset, 2.45);
  assert.deepEqual(layer.find("Rect").filter((r) => r.hasName("decoration")).map((r) => r.rotation()).sort(), angles, "tilts change between frames");

  // ...and the strips of neighbouring words do not touch
  render({ ...stickerPreset, animationOptions: { stickerTilt: 0, stickerPop: 0 } }, 1.45);
  const flat = layer.find("Rect").filter((r) => r.hasName("decoration")).map((r) => ({ line: r.parent, box: r.getClientRect({ skipShadow: true }) }));
  for (const a of flat) for (const b of flat) {
    if (a === b || a.line !== b.line || a.box.x > b.box.x) continue;
    assert.ok(a.box.x + a.box.width < b.box.x, "neighbouring strips overlap");
  }

  // Slam: one word at a time, fitted to the frame, staying between words
  const slamPreset = getPreset("Slam").captionsSettings;
  const visible = (t) => (render(slamPreset, t), words().filter((w) => w.opacity() > 0).map((w) => w.text().trim().toLowerCase()));
  assert.deepEqual(visible(1.45), ["two"]);
  assert.deepEqual(visible(1.95), ["two"], "the last word does not stay between words");
  render(slamPreset, 1.8);
  const two = byWord("two");
  assert.ok(two.scaleX() > 1.5, `the word is not enlarged: ${two.scaleX()}`);
  assert.ok(two.getClientRect().width <= size[0], "the word does not fit the frame");
  console.log("ok   Typewriter, Sticker Tape and Slam behave as described");
  // speakers: a speaker's color is the highlight in any preset; a word's own
  // color still wins
  const talk = [
    { word: "hello", startTime: 0, endTime: 0.9, speaker: 0 },
    { word: "there", startTime: 1, endTime: 1.9, speaker: 0, highlightColor: "#00FF00" },
  ];
  const renderTalk = (settings, time) => {
    layer.destroyChildren();
    renderFrame({ settings, captions: talk, time, size, layer, scale: size[1] / 480 });
    layer.draw();
  };
  const withSpeakers = { ...classic, speakers: [{ color: "#FF0000", label: "Ann" }] };
  renderTalk(withSpeakers, 0.5);
  assert.equal(byWord("hello").fill(), "#FF0000", "the speaker color is not the highlight");
  renderTalk(withSpeakers, 1.5);
  assert.equal(byWord("there").fill(), "#00FF00", "the speaker color beats the word's own");

  // Speaker Tags: a tag with the speaker's label and color above the screen
  const tags = getPreset("Speaker Tags").captionsSettings;
  const tagText = () => layer.find("Text").filter((t) => t.hasName("decoration")).map((t) => t.text());
  const tagFill = () => layer.find("Rect").filter((r) => r.hasName("decoration")).map((r) => r.fill());
  renderTalk({ ...tags, speakers: [{ color: "#FF0000", label: "Ann" }] }, 0.5);
  assert.deepEqual(tagText(), ["Ann"]);
  assert.deepEqual(tagFill(), ["#FF0000"]);
  assert.equal(byWord("hello").fill(), "#FF0000", "the spoken word is not in the speaker's color");
  const tag = layer.find("Group").find((g) => g.hasName("decoration"));
  const [tagBox, wordBox] = [tag, byWord("hello")].map((n) => n.getClientRect({ skipShadow: true }));
  assert.ok(tagBox.y + tagBox.height <= wordBox.y, `the tag is not above the words: ${JSON.stringify([tagBox, wordBox])}`);
  renderTalk(tags, 0.5);
  assert.deepEqual(tagText(), ["Speaker 1"], "no fallback label");
  renderTalk({ ...tags, animationOptions: { tagUnnamed: false } }, 0.5);
  assert.deepEqual(tagText(), [], "a tag without a label");
  render(tags, 1.45);
  assert.deepEqual(tagText(), [], "a tag for words without a speaker");
  console.log("ok   speakers color any preset; Speaker Tags shows the speaker");
}

// Keyword Blowup and Blur Focus
{
  const said = ["I", "made", "$10,000", "in", "a", "week"].map((word, i) => ({ word, startTime: i, endTime: i + 0.9 }));
  const renderSaid = (settings, time, captionsIn = said) => {
    layer.destroyChildren();
    renderFrame({ settings, captions: captionsIn, time, size, layer, scale: size[1] / 480 });
    layer.draw();
  };
  const words = () => layer.find("Text").filter((t) => !t.hasName("decoration"));
  const byWord = (w) => words().find((t) => t.text().trim().toLowerCase() === w);

  // keywords: numbers, amounts and trigger words, case and punctuation ignored
  for (const word of ["$10,000", "50%", "10x", "2026", "€5", "Never!", "FREE", "three", "million"]) {
    assert.equal(keywordEmphasis(word), 1, word);
  }
  for (const word of ["week", "one", "the", "Captions,"]) assert.equal(keywordEmphasis(word), 0, word);
  assert.equal(keywordEmphasis("pizza", ["Pizza"]), 1, "own keyword list");
  assert.equal(keywordEmphasis("never", ["pizza"]), 0, "an own list replaces the built-in words");

  // the key word is larger, white until spoken, then in the accent color
  const blowupPreset = getPreset("Keyword Blowup").captionsSettings;
  renderSaid(blowupPreset, 0.5);
  const base = byWord("made").fontSize();
  assert.ok(Math.abs(byWord("$10,000").fontSize() / base - 1.8) < 0.01, "the key word is not 1.8x");
  assert.equal(byWord("$10,000").fill(), blowupPreset.style.font.fontColor, "colored before it is spoken");
  renderSaid(blowupPreset, 2.02);
  assert.ok(byWord("$10,000").scaleX() > 1.1, "no blow-up when spoken");
  assert.equal(byWord("$10,000").fill(), blowupPreset.style.highlightColor);
  renderSaid(blowupPreset, 4.5);
  assert.equal(byWord("$10,000").fill(), blowupPreset.style.highlightColor, "loses its color once said");
  assert.equal(byWord("$10,000").scaleX(), 1, "does not settle");
  assert.equal(byWord("in").fill(), blowupPreset.style.font.fontColor, "a plain word is colored");
  // emphasis in the data wins over autoEmphasis
  renderSaid(blowupPreset, 0.5, said.map((c) => ({ ...c, emphasis: c.word === "week" ? 1 : 0 })));
  assert.equal(byWord("$10,000").fontSize(), base, "data emphasis 0 is not kept");
  assert.ok(byWord("week").fontSize() > base * 1.7, "data emphasis is not used");
  // other presets do not pick out keywords
  renderSaid(classic, 0.5);
  assert.equal(byWord("$10,000").fontSize(), byWord("made").fontSize());

  // Blur Focus: hidden until spoken, blurred as it arrives, then sharp text
  const blurPreset = getPreset("Blur Focus").captionsSettings;
  renderSaid(blurPreset, 1.5);
  assert.equal(byWord("$10,000").opacity(), 0, "a future word is visible");
  renderSaid(blurPreset, 2.05);
  const arriving = byWord("$10,000");
  assert.ok(arriving.blurRadius() > 0 && arriving.isCached(), "the arriving word is not blurred");
  const blurred = await hash();
  renderSaid(blurPreset, 2.05);
  assert.equal(await hash(), blurred, "blur frames are not reproducible");
  renderSaid(blurPreset, 2.6);
  assert.ok(!byWord("$10,000").isCached() && byWord("$10,000").opacity() === 1, "the word does not sharpen");
  console.log("ok   Keyword Blowup and Blur Focus behave as described");
}

// Emoji Beat, Impact Shake, Arc Baseline, Auto Contrast
{
  const said = ["Stop", "this", "insane", "money", "trick"].map((word, i) => ({ word, startTime: i, endTime: i + 0.9 }));
  const draw = (settings, time, captionsIn = said, backdrop) => {
    layer.destroyChildren();
    renderFrame({ settings, captions: captionsIn, time, size, layer, scale: size[1] / 480, backdrop });
    layer.draw();
  };
  const words = () => layer.find("Text").filter((t) => !t.hasName("decoration"));
  const byWord = (w) => words().find((t) => t.text().trim().toLowerCase() === w);
  const emojiNodes = () => layer.find("Text").filter((t) => t.hasName("decoration"));

  // emoji from the built-in words, plurals and punctuation ignored
  assert.equal(emojiFor("Money!"), "💰");
  assert.equal(emojiFor("minutes,"), "⏱️");
  assert.equal(emojiFor("the"), undefined);
  assert.equal(emojiFor("pizza", { pizza: "🍕" }), "🍕");

  // an emoji appears over a word once it is spoken, and stays for the screen
  const emojiPreset = { ...getPreset("Emoji Beat").captionsSettings, linesPerPage: 2 };
  draw(emojiPreset, 0.5);
  assert.deepEqual(emojiNodes().map((t) => t.text()), ["✋"], "an emoji before its word");
  draw(emojiPreset, 2.5);
  assert.deepEqual(emojiNodes().map((t) => t.text()), ["✋", "🤯"]);
  assert.ok(emojiNodes().every((t) => t.fontFamily() === "Noto Color Emoji"));
  // data emoji win; with emojiAuto 0 only data emoji show
  draw({ ...emojiPreset, animationOptions: { emojiAuto: 0 } }, 2.5, said.map((c) => ({ ...c, emoji: c.word === "this" ? "👉" : undefined })));
  assert.deepEqual(emojiNodes().map((t) => t.text()), ["👉"]);

  // loudness: louder words get higher values, 0–1
  const rate = 1000;
  const samples = new Float32Array(rate * 5);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.sin(i) * (i < rate * 2 ? 0.05 : 0.8);
  const loud = measureLoudness(samples, rate, said);
  assert.ok(loud[0].loudness < 0.2 && loud[3].loudness > 0.9, `loudness ${loud.map((c) => c.loudness)}`);
  assert.equal(measureLoudness(samples, rate, [{ ...said[0], loudness: 0.5 }])[0].loudness, 0.5, "keeps given loudness");

  // Impact Shake: the spoken word moves more when it was said louder
  const shake = getPreset("Impact Shake").captionsSettings;
  const offset = (loudness) => {
    draw(shake, 2.03, said.map((c) => ({ ...c, loudness })));
    const word = byWord("insane");
    draw({ ...shake, animation: "none" }, 2.03, said);
    const still = byWord("insane");
    return Math.hypot(word.x() - word.offsetX() - still.x(), word.y() - word.offsetY() - still.y()) + Math.abs(word.rotation());
  };
  assert.ok(offset(1) > offset(0.2) * 3, "loud words do not shake harder");
  draw(shake, 2.03, said.map((c) => ({ ...c, loudness: 1 })));
  assert.ok(
    words().filter((t) => t.text().trim().toLowerCase() !== "insane").every((t) => t.rotation() === 0),
    "a word that is not spoken shakes",
  );

  // Arc Baseline: words turn along the curve, both ends the same way down
  const arcPreset = { ...getPreset("Arc Baseline").captionsSettings, linesPerPage: 1 };
  draw(arcPreset, 0.5, said.slice(0, 2));
  const [first, last] = ["stop", "this"].map(byWord);
  assert.ok(first.rotation() < -3 && last.rotation() > 3, "words do not follow the arc");
  draw({ ...arcPreset, animationOptions: { arcDirection: -1 } }, 0.5, said.slice(0, 2));
  assert.ok(byWord("stop").rotation() > 3, "arcDirection -1 does not bend the other way");

  // Auto Contrast: the plate follows the footage under the captions
  const contrast = getPreset("Auto Contrast").captionsSettings;
  const flat = (luma) => createBackdropSampler([{ time: 0, width: 4, height: 4, data: new Uint8Array(16).fill(luma) }]);
  const plate = () => layer.find("Rect").filter((r) => r.hasName("decoration")).map((r) => r.opacity());
  draw(contrast, 0.5, said, flat(10));
  assert.equal(plate().length, 0, "a plate over dark, flat footage");
  draw(contrast, 0.5, said, flat(240));
  assert.ok(plate().length > 0 && plate()[0] > 0.6, "no strong plate over bright footage");
  draw(contrast, 0.5, said);
  assert.ok(Math.abs(plate()[0] - 0.5 * 0.78) < 0.01, "default plate without a backdrop");
  // a sampler averages frames over a time range, and falls back to the nearest
  const sampler = createBackdropSampler([
    { time: 0, width: 2, height: 1, data: new Uint8Array([0, 0]) },
    { time: 1, width: 2, height: 1, data: new Uint8Array([255, 255]) },
  ]);
  assert.ok(Math.abs(sampler({ x: 0, y: 0, width: 1, height: 1 }, 0, 1).luma - 0.5) < 1e-9);
  assert.equal(sampler({ x: 0, y: 0, width: 1, height: 1 }, 5, 6).luma, 1);
  console.log("ok   Emoji Beat, Impact Shake, Arc Baseline and Auto Contrast behave as described");
}
