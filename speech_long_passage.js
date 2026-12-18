// Align bounded, unprompted transcript chunks to the full text before grading.
import { alignWords, words } from './speech_target.js?v=2026-10-28b';
export const LONG_RECORDING_MS = 120000;
export const SHORT_AUDIO_SECONDS = 20;
export const SHORT_TARGET_WORDS = 40;
const RATE = 16000;
export function audioWindows(audio, count) {
  const n = Math.min(Math.max(1, Math.floor(audio.length / (RATE * 0.4))), Math.max(2, Math.ceil(audio.length / (RATE * 13)), Math.ceil(count / 24)));
  const pieces = [];
  let start = 0;
  for (let i = 1; i < n; i++) {
    const ideal = Math.floor(audio.length * i / n);
    const wiggle = Math.min(RATE, Math.floor(audio.length / n / 4));
    let split = ideal, best = Infinity;
    for (let pos = ideal - wiggle; pos <= ideal + wiggle; pos += 320) {
      let power = 0;
      for (let j = Math.max(start, pos - 480); j < Math.min(audio.length, pos + 480); j += 8) power += audio[j] ** 2;
      const cost = power + 0.002 * Math.abs(pos - ideal) / Math.max(1, wiggle);
      if (cost < best) { best = cost; split = pos; }
    }
    pieces.push(audio.subarray(start, split));
    start = split;
  }
  pieces.push(audio.subarray(start));
  return pieces;
}

export async function assessPassage(audio, target, { decode, assess }) {
  const expected = words(target);
  const chunks = audioWindows(audio, expected.length);
  const transcripts = [];
  for (const chunk of chunks) transcripts.push((await decode(chunk)).trim());
  // Keep transcript offsets (not string searches) so repeated words and phrases
  // don't cause a later chunk to be mapped back to an earlier occurrence.
  const chunkStarts = [];
  let combined = '';
  for (const transcript of transcripts) { chunkStarts.push(combined.length); combined += transcript + '\n'; }
  const mapping = alignWords(target, combined).heard;
  const anchors = chunks.map(() => []);
  mapping.forEach((hit, index) => {
    if (!hit || hit.normal !== expected[index].normal) return;
    let owner = chunkStarts.length - 1;
    while (owner >= 0 && chunkStarts[owner] > hit.start) owner--;
    if (owner >= 0) anchors[owner].push(index);
  });
  const targetWords = expected.map(w => ({ text: w.text, heardClear: false, basis: null }));
  const anchored = anchors.map((hits, i) => hits.length ? i : -1).filter(i => i >= 0);
  let gradedWords = 0, overallSum = 0, scoreCount = 0, anyChecked = false;
  for (let p = 0; p < anchored.length; p++) {
    const i = anchored[p], hits = anchors[i];
    const previous = anchors[anchored[p - 1]], next = anchors[anchored[p + 1]];
    // Small recognition gaps can be included, but do not assign a large
    // unspoken section to a chunk (e.g. when the reader stops halfway).
    const start = Math.max(0, hits[0] - 3, previous ? Math.ceil((previous.at(-1) + hits[0]) / 2) : 0);
    const end = Math.min(expected.length, hits.at(-1) + 4, next ? Math.ceil((hits.at(-1) + next[0]) / 2) : expected.length);
    if (end - start > SHORT_TARGET_WORDS || (hits.length < 2 && expected.length > 2)) continue;
    let result;
    try {
      result = await assess(chunks[i], target.slice(expected[start].start, expected[end - 1].end));
    } catch (error) {
      if (error?.message === 'Invalid target token length') continue;
      throw error;
    }
    if (result.status !== 'checked' || result.targetWords?.length !== end - start) continue;
    anyChecked = true;
    for (let j = start; j < end; j++) targetWords[j] = result.targetWords[j - start];
    if (result.pronunciation?.hasSpeech && Number.isFinite(result.pronunciation.overall)) {
      gradedWords += end - start;
      overallSum += result.pronunciation.overall * (end - start);
      scoreCount += result.targetWords.filter(w => w.grade === 'green' || w.grade === 'yellow').length;
    }
  }
  const overall = gradedWords ? Math.round(overallSum / expected.length) : 0;
  const stars = !gradedWords ? 0 : (gradedWords === expected.length && targetWords.every(w => w.grade === 'green')) ? 3 : (overall >= 55 || scoreCount * 2 >= expected.length) ? 2 : 1;
  return {
    status: anyChecked ? 'checked' : 'unassessed',
    targetWords, transcript: combined.trim(),
    pronunciation: gradedWords ? { hasSpeech: true, overall, stars } : null,
  };
}
