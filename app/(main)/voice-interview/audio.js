export async function readQuestion(text, signal) {
  signal.throwIfAborted();
  const synthesis = window.speechSynthesis;
  if (!synthesis) throw new Error("Read the question below and press Record.");
  await new Promise((resolve, reject) => {
    const speech = new SpeechSynthesisUtterance(text);
    // Some speech engines never dispatch an end or error event.
    const timeout = setTimeout(() => {
      cleanup();
      synthesis.cancel();
      reject(new Error("Voice playback timed out."));
    }, 10000 + text.length * 120);
    function cleanup() {
      clearTimeout(timeout);
      signal.removeEventListener("abort", abort);
      speech.onend = null;
      speech.onerror = null;
    }
    function abort() {
      cleanup();
      synthesis.cancel();
      resolve();
    }
    speech.lang = "en-US";
    speech.onend = () => { cleanup(); resolve(); };
    speech.onerror = () => {
      cleanup();
      reject(new Error("Voice unavailable. Read the question and press Record."));
    };
    signal.addEventListener("abort", abort, { once: true });
    try {
      synthesis.speak(speech);
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}

// Silence detection is optional. Recording must work even if Web Audio is suspended.
export const pauseSeconds = 6;

export async function recordAnswer(signal, onReady, onLevel, onCountdown) {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    throw new DOMException("Recording unavailable", "NotSupportedError");
  }
  signal.throwIfAborted();
  let stream;
  let context;
  let interval;
  let limit;
  let cancel;
  try {
    // Resume during the Record click, before the microphone permission prompt.
    if (window.AudioContext) {
      try {
        context = new AudioContext();
        if (context.state === "suspended") context.resume().catch(() => {});
      } catch {
        context = null;
      }
    }
    stream = await navigator.mediaDevices.getUserMedia({ audio: {
      echoCancellation: true, noiseSuppression: true, autoGainControl: true,
    } });
    signal.throwIfAborted();
    const recorder = new MediaRecorder(stream, { audioBitsPerSecond: 48000 });
    const chunks = [];
    return await new Promise((resolve, reject) => {
      let automatic = false;
      const stop = (auto = false) => {
        if (recorder.state !== "recording") return;
        automatic = auto;
        recorder.stop();
      };
      cancel = () => {
        stop();
        stream.getTracks().forEach(track => track.stop());
        reject(signal.reason);
      };
      signal.addEventListener("abort", cancel, { once: true });
      recorder.ondataavailable = event => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onerror = event => reject(event.error || new Error("Recording interrupted."));
      recorder.onstop = () => {
        if (!chunks.length) return reject(new DOMException("Empty recording", "NoDataError"));
        const type = (recorder.mimeType || chunks[0].type).split(";")[0];
        const ext = type.includes("mp4") ? "mp4" : type.includes("ogg") ? "ogg" : "webm";
        resolve({ file: new File(chunks, "answer." + ext, { type }), automatic });
      };
      recorder.start();
      limit = setTimeout(() => stop(true), 120000);
      onReady(() => stop());

      onLevel(null);
      if (!context) return;
      try {
        const analyser = context.createAnalyser();
        analyser.fftSize = 1024;
        context.createMediaStreamSource(stream).connect(analyser);
        const samples = new Float32Array(analyser.fftSize);
        let lastSpeech = 0;
        let voiced = 0;
        let floor = 0.004;
        let started;
        interval = setInterval(() => {
          if (recorder.state !== "recording") return;
          if (context.state !== "running") {
            onCountdown(null);
            onLevel(null);
            return;
          }
          const now = performance.now();
          started ??= now;
          analyser.getFloatTimeDomainData(samples);
          const rms = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
          const speaking = rms > Math.max(0.006, floor * 2.4);
          onLevel(speaking ? Math.min(1, Math.sqrt(rms * 8)) : 0);
          if (speaking) {
            lastSpeech = now;
            voiced++;
          } else {
            floor = floor * 0.92 + rms * 0.08;
          }
          const remaining = pauseSeconds - (now - lastSpeech) / 1000;
          onCountdown(voiced >= 3 && remaining <= 3 ? Math.ceil(remaining) : null);
          if (voiced >= 3 && remaining <= 0) stop(true);
          if (voiced < 3 && now - started > 15000) {
            reject(new DOMException("No speech detected", "NoDataError"));
            stop();
          }
        }, 80);
      } catch {
        // The Send answer button and time limit still stop the recorder.
      }
    });
  } finally {
    if (cancel) signal.removeEventListener("abort", cancel);
    clearInterval(interval);
    clearTimeout(limit);
    stream?.getTracks().forEach(track => track.stop());
    context?.close().catch(() => {});
  }
}
