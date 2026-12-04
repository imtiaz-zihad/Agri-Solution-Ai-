interface SR { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onerror: () => void; start: () => void }
export function listen(onText: (t: string) => void, onFail: () => void) {
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!C) return onFail();
  const r = new C();
  r.lang = "bn-BD"; r.onresult = (e) => onText(e.results[0][0].transcript); r.onerror = onFail;
  try { r.start(); } catch { onFail(); }
}
