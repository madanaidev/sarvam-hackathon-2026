'use client';

import { useEffect, useRef, useState } from 'react';
import { LANGUAGE_CODE_MAP, LANGUAGES, VOICES, WELCOME_SEGMENTS } from '../lib/languages';

const LEVELS = [...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`), 'Undergraduate'];
const MAX_CHUNK_CHARS = 400;

function toPlainSpeechText(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*_`~>-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSpeechChunks(markdown) {
  const text = toPlainSpeechText(markdown);
  if (!text) return [];
  if (text.length <= MAX_CHUNK_CHARS) return [text];

  const chunks = [];
  let remaining = text;

  while (remaining.length > MAX_CHUNK_CHARS) {
    const slice = remaining.slice(0, MAX_CHUNK_CHARS);
    const splitAt = Math.max(
      slice.lastIndexOf('। '),
      slice.lastIndexOf('. '),
      slice.lastIndexOf('? '),
      slice.lastIndexOf('! '),
      slice.lastIndexOf(' ')
    );
    const cut = splitAt > MAX_CHUNK_CHARS * 0.4 ? splitAt + 1 : MAX_CHUNK_CHARS;
    chunks.push(remaining.slice(0, cut).trim());
    remaining = remaining.slice(cut).trim();
  }

  if (remaining) chunks.push(remaining);
  return chunks.filter(Boolean);
}

export default function Home() {
  const [topic, setTopic] = useState('');
  const [language, setLanguage] = useState('Hindi');
  const [level, setLevel] = useState('Class 8');
  const [mode, setMode] = useState('Explain');
  const [voice, setVoice] = useState('angel');
  const [result, setResult] = useState('');
  const [apiError, setApiError] = useState('');
  const [busy, setBusy] = useState(false);

  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [audioState, setAudioState] = useState('idle'); // idle | loading | playing | paused
  const [welcomeState, setWelcomeState] = useState('idle'); // idle | loading | playing | paused
  const [welcomeSpeaker, setWelcomeSpeaker] = useState('');
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const recognitionRef = useRef(null);
  const manualMicStopRef = useRef(false);

  const audioRef = useRef(null);
  const textChunksRef = useRef([]);
  const audioCacheRef = useRef(new Map());
  const manualAudioStopRef = useRef(false);

  const welcomeAudioRef = useRef(null);
  const welcomeCacheRef = useRef(new Map());
  const manualWelcomeStopRef = useRef(false);

  function stopAudio() {
    manualAudioStopRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    textChunksRef.current = [];
    audioCacheRef.current.clear();
    setAudioState('idle');
  }

  function stopWelcome() {
    manualWelcomeStopRef.current = true;
    if (welcomeAudioRef.current) {
      welcomeAudioRef.current.pause();
      welcomeAudioRef.current.currentTime = 0;
      welcomeAudioRef.current = null;
    }
    setWelcomeState('idle');
    setWelcomeSpeaker('');
  }

  function stopMic() {
    manualMicStopRef.current = true;
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
  }

  function fetchTtsSegment(text, segLanguage, segVoice) {
    return fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language: segLanguage, voice: segVoice }),
    }).then(async (r) => {
      const d = await r.json();
      if (!r.ok || !d.audio) {
        throw new Error(d.error || 'Unable to generate voice audio.');
      }
      return d.audio;
    });
  }

  function fetchWelcomeSegment(index) {
    if (welcomeCacheRef.current.has(index)) {
      return welcomeCacheRef.current.get(index);
    }
    const seg = WELCOME_SEGMENTS[index];
    if (!seg) return Promise.resolve(null);
    const promise = fetchTtsSegment(seg.text, seg.language, seg.voice);
    welcomeCacheRef.current.set(index, promise);
    return promise;
  }

  async function playWelcomeAt(index) {
    if (manualWelcomeStopRef.current || index >= WELCOME_SEGMENTS.length) {
      stopWelcome();
      return;
    }

    const seg = WELCOME_SEGMENTS[index];
    try {
      setWelcomeState('loading');
      setWelcomeSpeaker(seg.speakerLabel);
      const base64Audio = await fetchWelcomeSegment(index);
      if (manualWelcomeStopRef.current || !base64Audio) {
        if (manualWelcomeStopRef.current) setWelcomeState('idle');
        return;
      }

      if (index + 1 < WELCOME_SEGMENTS.length) {
        fetchWelcomeSegment(index + 1).catch(() => {});
      }

      const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);
      audio.onended = () => {
        if (!manualWelcomeStopRef.current) {
          playWelcomeAt(index + 1);
        }
      };
      audio.onerror = () => {
        stopWelcome();
      };
      welcomeAudioRef.current = audio;
      await audio.play();
      setAutoplayBlocked(false);
      setWelcomeState('playing');
    } catch (err) {
      if (err?.name === 'NotAllowedError') {
        setAutoplayBlocked(true);
      }
      stopWelcome();
    }
  }

  async function startWelcome() {
    stopAudio();
    setAutoplayBlocked(false);
    manualWelcomeStopRef.current = false;
    await playWelcomeAt(0);
  }

  async function toggleWelcomePauseResume() {
    if (!welcomeAudioRef.current) return;
    if (welcomeState === 'playing') {
      welcomeAudioRef.current.pause();
      setWelcomeState('paused');
    } else if (welcomeState === 'paused') {
      setWelcomeState('playing');
      await welcomeAudioRef.current.play();
    }
  }

  useEffect(() => {
    startWelcome();
    return () => {
      stopMic();
      stopAudio();
      stopWelcome();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleMic() {
    setVoiceError('');
    if (listening) {
      stopMic();
      return;
    }

    const SpeechRecognition =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognition) {
      setVoiceError('Voice input is not supported in this browser. Please type your topic.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = LANGUAGE_CODE_MAP[language] || 'hi-IN';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript.trim()) {
        setTopic((prev) =>
          prev.trim() ? `${prev.trim()} ${finalTranscript.trim()}` : finalTranscript.trim()
        );
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setVoiceError('Microphone permission denied. Please allow microphone access.');
        stopMic();
      }
    };

    recognition.onend = () => {
      if (!manualMicStopRef.current) {
        try {
          recognition.start();
          return;
        } catch {
          // Fall through if restart fails
        }
      }
      setListening(false);
    };

    manualMicStopRef.current = false;
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }

  function fetchChunkAudio(index) {
    if (audioCacheRef.current.has(index)) {
      return audioCacheRef.current.get(index);
    }

    const chunkText = textChunksRef.current[index];
    if (!chunkText) return Promise.resolve(null);

    const promise = fetchTtsSegment(chunkText, language, voice);
    audioCacheRef.current.set(index, promise);
    return promise;
  }

  async function playChunkAt(index) {
    if (manualAudioStopRef.current || index >= textChunksRef.current.length) {
      stopAudio();
      return;
    }

    try {
      setAudioState('loading');
      const base64Audio = await fetchChunkAudio(index);
      if (manualAudioStopRef.current || !base64Audio) {
        if (manualAudioStopRef.current) setAudioState('idle');
        return;
      }

      if (index + 1 < textChunksRef.current.length) {
        fetchChunkAudio(index + 1).catch(() => {});
      }

      const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);
      audio.onended = () => {
        if (!manualAudioStopRef.current) {
          playChunkAt(index + 1);
        }
      };
      audio.onerror = () => {
        stopAudio();
        setVoiceError('Unable to play generated audio.');
      };
      audioRef.current = audio;
      setAudioState('playing');
      await audio.play();
    } catch (err) {
      stopAudio();
      setVoiceError(err?.message || 'Unable to play voice audio.');
    }
  }

  async function startAudio() {
    stopWelcome();
    setVoiceError('');
    if (!result) return;

    const chunks = splitSpeechChunks(result);
    if (chunks.length === 0) {
      setVoiceError('No speakable text available.');
      return;
    }

    manualAudioStopRef.current = false;
    audioCacheRef.current.clear();
    textChunksRef.current = chunks;
    await playChunkAt(0);
  }

  async function togglePauseResume() {
    if (!audioRef.current) return;
    if (audioState === 'playing') {
      audioRef.current.pause();
      setAudioState('paused');
    } else if (audioState === 'paused') {
      setAudioState('playing');
      await audioRef.current.play();
    }
  }

  async function submit(e) {
    e.preventDefault();
    stopAudio();
    stopWelcome();
    setVoiceError('');
    setApiError('');
    setBusy(true);
    setResult('');

    try {
      const r = await fetch('/api/learn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, language, level, mode }),
      });
      const d = await r.json();
      if (r.ok) {
        setResult(d.answer);
      } else {
        setApiError(d.error || 'Something went wrong. Please try again.');
      }
    } catch {
      setApiError('Unable to connect. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const activeVoiceLabel = VOICES.find((v) => v.id === voice)?.label || 'Angel (Female)';

  return (
    <main>
      <header>
        K-SETU <span>AI</span>
      </header>
      <p className="eyebrow">LEARN IN YOUR LANGUAGE</p>
      <h1>Curiosity has no language barrier.</h1>
      <p className="subtitle">
        Explore a topic or practice with a personalized quiz powered by Sarvam AI.
      </p>

      <div className="welcome-card" role="region" aria-label="Welcome voice guide">
        <div className="welcome-info">
          <strong>Welcome Voice Guide</strong>
          <span>
            {welcomeState === 'playing' || welcomeState === 'paused' || welcomeState === 'loading'
              ? `Speaking: ${welcomeSpeaker}`
              : autoplayBlocked
                ? 'Click Play Welcome to hear Angel & Madan introduce this hackathon project.'
                : 'Hackathon Tour · Angel (Female) → Madan (Male) → Angel (Female)'}
          </span>
        </div>
        <div className="audio-controls">
          {welcomeState === 'idle' && (
            <button type="button" className="secondary-btn" onClick={startWelcome}>
              Play Welcome
            </button>
          )}
          {welcomeState === 'loading' && (
            <button type="button" className="secondary-btn" disabled>
              Starting…
            </button>
          )}
          {(welcomeState === 'playing' || welcomeState === 'paused') && (
            <>
              <button
                type="button"
                className={`secondary-btn ${welcomeState === 'playing' ? 'active' : ''}`}
                onClick={toggleWelcomePauseResume}
              >
                {welcomeState === 'playing' ? 'Pause' : 'Resume'}
              </button>
              <button type="button" className="secondary-btn" onClick={stopWelcome}>
                Stop
              </button>
            </>
          )}
        </div>
      </div>

      <form onSubmit={submit}>
        <div className="controls-grid">
          <label htmlFor="level-select">
            Learning level
            <select
              id="level-select"
              name="level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              {LEVELS.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </label>

          <label htmlFor="language-select">
            Language
            <select
              id="language-select"
              name="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              {LANGUAGES.map((x) => (
                <option key={x.name} value={x.name}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>

          <label htmlFor="mode-select">
            Activity
            <select
              id="mode-select"
              name="mode"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
            >
              <option value="Explain">Explain</option>
              <option value="Quiz">Quiz</option>
            </select>
          </label>

          <label htmlFor="voice-select">
            Voice
            <select
              id="voice-select"
              name="voice"
              value={voice}
              onChange={(e) => setVoice(e.target.value)}
            >
              {VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="field-header">
          <label htmlFor="topic-input">What would you like to learn?</label>
          <button
            type="button"
            className={`secondary-btn ${listening ? 'active' : ''}`}
            onClick={toggleMic}
          >
            {listening ? 'Stop listening' : 'Speak topic'}
          </button>
        </div>
        <textarea
          id="topic-input"
          name="topic"
          required
          maxLength={1000}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="How does photosynthesis work?"
        />

        {(voiceError || apiError) && (
          <p className="voice-error" role="alert">
            {voiceError || apiError}
          </p>
        )}

        <button type="submit" className="primary-btn" disabled={busy}>
          {busy ? 'Generating…' : 'Start learning'}
        </button>
      </form>

      {result && (
        <section aria-live="polite">
          <div className="result-header">
            <div>
              <h2>Your learning space</h2>
              <p className="result-meta">
                {level} · {language} · {mode} · {activeVoiceLabel}
              </p>
            </div>
            <div className="audio-controls">
              {audioState === 'idle' && (
                <button type="button" className="secondary-btn" onClick={startAudio}>
                  Listen
                </button>
              )}
              {audioState === 'loading' && (
                <button type="button" className="secondary-btn" disabled>
                  Preparing audio…
                </button>
              )}
              {(audioState === 'playing' || audioState === 'paused') && (
                <>
                  <button
                    type="button"
                    className={`secondary-btn ${audioState === 'playing' ? 'active' : ''}`}
                    onClick={togglePauseResume}
                  >
                    {audioState === 'playing' ? 'Pause' : 'Resume'}
                  </button>
                  <button type="button" className="secondary-btn" onClick={stopAudio}>
                    Stop
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="answer">{result}</div>
        </section>
      )}

      <footer>Powered by Sarvam AI · AI answers may contain mistakes.</footer>
    </main>
  );
}
