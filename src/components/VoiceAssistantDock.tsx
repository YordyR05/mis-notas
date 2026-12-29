import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { AppliedChange, MediaStatus } from '../types/media';

interface VoiceAssistantDockProps {
  hasGeminiKey: boolean;
  isAnalyzing: boolean;
  lastSummary: string | null;
  lastQueryAnswer: string | null;
  lastEngine: 'gemini' | 'local-nlp' | null;
  lastChanges: AppliedChange[];
  canUndo: boolean;
  externalTriggerCount: number;
  onListeningChange: (listening: boolean) => void;
  onSubmitTranscript: (text: string) => Promise<void>;
  onUndo: () => void;
  onDismissResult: () => void;
}

const SAMPLE_PROMPTS = [
  {
    label: 'Ejemplo completo (4 títulos)',
    text: 'Diarios de vampiro voy en la temporada 6 capítulo 10, One Punch Man no lo he visto, Ataque a los Titanes me faltó la última temporada, quiero ver la serie de Dark',
  },
  {
    label: 'Estreno preventivo',
    text: 'Chainsaw Man esperando nueva temporada sale en 5 días con 5 capítulos nuevos',
  },
  {
    label: 'Marcar completado',
    text: 'Breaking Bad ya lo vi completo',
  },
  {
    label: 'Preguntar al asistente',
    text: '¿Qué tengo pendiente por ver?',
  },
];

const STATUS_LABELS: Record<MediaStatus, string> = {
  in_progress: 'En progreso',
  waiting_season: 'Esperando temporada',
  waiting_episodes: 'Esperando capítulos',
  pending: 'Pendientes',
  completed: 'Vistos completos',
};

export function VoiceAssistantDock({
  hasGeminiKey,
  isAnalyzing,
  lastSummary,
  lastQueryAnswer,
  lastEngine,
  lastChanges,
  canUndo,
  externalTriggerCount,
  onListeningChange,
  onSubmitTranscript,
  onUndo,
  onDismissResult,
}: VoiceAssistantDockProps) {
  const [isListening, setIsListening] = useState(false);
  const [draft, setDraft] = useState('');
  const [interimText, setInterimText] = useState('');
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const heroRef = useRef<HTMLElement>(null);
  const prevTriggerRef = useRef(externalTriggerCount);

  const SpeechRecognitionAPI =
    typeof window !== 'undefined'
      ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      : null;

  useEffect(() => {
    onListeningChange(isListening);
  }, [isListening, onListeningChange]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const startListening = () => {
    setSpeechError(null);
    heroRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });

    if (!SpeechRecognitionAPI) {
      setSpeechError(
        'Tu navegador no soporta dictado directo (usa Chrome/Edge) — puedes escribir abajo o probar los ejemplos.'
      );
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = 'es-ES';
      recognition.continuous = true;
      recognition.interimResults = true;

      let finalTranscript = draft ? `${draft} ` : '';

      recognition.onstart = () => {
        setIsListening(true);
        setInterimText('');
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += `${piece} `;
          } else {
            interim += piece;
          }
        }
        setDraft(finalTranscript.trim());
        setInterimText(interim);
      };

      recognition.onerror = (event: any) => {
        if (event.error === 'not-allowed') {
          setSpeechError(
            'Permiso de micrófono denegado. Habilítalo en tu navegador o escribe tu nota aquí.'
          );
        } else if (event.error !== 'aborted') {
          setSpeechError(
            `No se pudo captar audio (${event.error}). Inténtalo de nuevo o escribe tu nota.`
          );
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimText('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setSpeechError('No se pudo iniciar el micrófono. Escribe tu nota aquí abajo.');
      setIsListening(false);
    }
  };

  const stopListening = async (autoSend = false) => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
    const fullText = `${draft} ${interimText}`.trim();
    setInterimText('');
    if (autoSend && fullText) {
      setDraft('');
      await onSubmitTranscript(fullText);
    }
  };

  useEffect(() => {
    if (externalTriggerCount !== prevTriggerRef.current) {
      prevTriggerRef.current = externalTriggerCount;
      if (isListening) {
        stopListening(true);
      } else {
        startListening();
      }
    }
  }, [externalTriggerCount]);

  const handleSend = async (textOverride?: string) => {
    const content = (textOverride ?? `${draft} ${interimText}`).trim();
    if (!content || isAnalyzing) return;
    if (isListening) {
      await stopListening(false);
    }
    setDraft('');
    setInterimText('');
    await onSubmitTranscript(content);
  };

  const hasFeedback = Boolean(lastSummary || lastQueryAnswer || lastChanges.length > 0);

  return (
    <>
      {/* HERO VOICE ASSISTANT SECTION — FRONT & CENTER AT TOP OF APP */}
      <section
        ref={heroRef}
        className="surface-card relative overflow-hidden rounded-3xl border-2 p-5 sm:p-6 transition-all"
        style={{
          borderColor: isListening ? '#e11d48' : 'var(--accent-border)',
        }}
      >
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full opacity-20 blur-3xl"
          style={{
            background: isListening
              ? 'radial-gradient(circle, #f43f5e, transparent 70%)'
              : 'radial-gradient(circle, var(--accent-1), transparent 70%)',
          }}
        />

        <div className="relative flex flex-col gap-5 md:flex-row md:items-center">
          {/* Big Unmistakable Microphone Button */}
          <div className="flex items-center gap-4 md:flex-col md:items-center md:gap-2 shrink-0">
            <button
              onClick={() => (isListening ? stopListening(true) : startListening())}
              disabled={isAnalyzing}
              aria-label={isListening ? 'Detener micrófono y analizar' : 'Activar micrófono asistente'}
              className={`relative flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 flex-col items-center justify-center rounded-full text-white shadow-xl transition active:scale-95 ${
                isListening
                  ? 'animate-mic-glow bg-gradient-to-br from-rose-500 to-pink-600'
                  : 'btn-accent hover:scale-105'
              }`}
            >
              {isListening ? (
                <MicOff className="h-9 w-9 sm:h-10 sm:w-10" />
              ) : (
                <Mic className="h-9 w-9 sm:h-10 sm:w-10" />
              )}
              <span className="mt-1 text-[10px] font-extrabold uppercase tracking-wider">
                {isListening ? 'Enviar' : 'Hablar'}
              </span>
            </button>

            <div className="md:hidden">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold text-main">
                  Dictar nota por micrófono
                </h2>
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-1)' }}
                >
                  {isListening ? 'Escuchando' : hasGeminiKey ? 'Gemini AI' : 'Voz Activa'}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted">
                Toca el micrófono y háblame normal para organizar y actualizar tu lista.
              </p>
            </div>
          </div>

          {/* Right Panel: Heading, Live Transcript / Input, and Examples */}
          <div className="min-w-0 flex-1 space-y-3">
            <div className="hidden md:flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="font-display text-xl font-bold text-main">
                    Dictar nota por micrófono
                  </h2>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: isListening ? 'rgba(244,63,94,0.16)' : 'var(--accent-soft)',
                      color: isListening ? '#e11d48' : 'var(--accent-1)',
                    }}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {isListening
                      ? 'Escuchando en vivo...'
                      : hasGeminiKey
                        ? 'Gemini 2.5 Flash'
                        : 'IA Español Lista'}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  Toca el micrófono grande y háblame como en una conversación normal — deduzco
                  títulos, capítulos, renglones y fechas de estreno automáticamente.
                </p>
              </div>
            </div>

            {/* Live Waveform or Editable Transcript Input */}
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1 min-w-0">
                {isListening ? (
                  <div className="flex items-center gap-3 rounded-2xl border-2 border-rose-500/50 bg-rose-500/10 px-4 py-3">
                    <div className="flex h-6 items-center gap-1 shrink-0">
                      {[0, 140, 280, 90, 220, 340].map((delay, idx) => (
                        <span
                          key={idx}
                          className="animate-voice-wave h-full w-1 rounded-full bg-rose-500"
                          style={{ animationDelay: `${delay}ms` }}
                        />
                      ))}
                    </div>
                    <p className="truncate text-sm font-medium text-main">
                      {`${draft} ${interimText}`.trim() ||
                        'Habla ahora... ej: "Diarios de vampiro voy en temporada 6 capítulo 10, quiero ver Dark"'}
                    </p>
                  </div>
                ) : (
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSend();
                    }}
                    placeholder='Dicta con el micrófono o escribe aquí: "Diarios de vampiro voy en T6 cap 10, quiero ver Dark..."'
                    className="surface-input w-full rounded-2xl border px-4 py-3 text-sm focus:outline-none"
                  />
                )}
              </div>

              <button
                onClick={() => (isListening ? stopListening(true) : handleSend())}
                disabled={isAnalyzing || (!isListening && !draft.trim() && !interimText.trim())}
                className="btn-accent flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-bold shadow-md transition disabled:cursor-not-allowed disabled:opacity-45"
              >
                {isAnalyzing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>{isListening ? 'Detener y organizar' : 'Organizar con IA'}</span>
              </button>
            </div>

            {/* Quick Voice Samples */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-muted mr-1">Prueba rápida:</span>
              {SAMPLE_PROMPTS.map((sample) => (
                <button
                  key={sample.label}
                  onClick={() => handleSend(sample.text)}
                  disabled={isAnalyzing}
                  className="surface-subtle rounded-full border px-3 py-1 text-xs font-medium text-sub transition hover:text-main disabled:opacity-50"
                >
                  ⚡ {sample.label}
                </button>
              ))}
            </div>

            {speechError && (
              <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-600">
                {speechError}
              </p>
            )}
          </div>
        </div>

        {/* AI Feedback / Action Confirmation Cards */}
        {hasFeedback && (
          <div
            className="mt-4 rounded-2xl border p-4"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--accent-border)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-xl"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-1)' }}
                >
                  <Sparkles className="h-4 w-4" />
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-display text-sm font-bold text-main">
                    {lastSummary || 'Análisis completado'}
                  </h4>
                  <span className="surface-card rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sub">
                    {lastEngine === 'gemini' ? 'Gemini AI' : 'IA Instantánea'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {canUndo && lastChanges.length > 0 && (
                  <button
                    onClick={onUndo}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-500/35 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-600 transition hover:bg-amber-500/25"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Deshacer
                  </button>
                )}
                <button
                  onClick={onDismissResult}
                  className="rounded-lg p-1 text-muted transition hover:text-main"
                  aria-label="Cerrar resumen"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {lastQueryAnswer && (
              <p className="mt-2.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2.5 text-sm leading-relaxed text-main">
                {lastQueryAnswer}
              </p>
            )}

            {lastChanges.length > 0 && (
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {lastChanges.map((ch) => (
                  <div
                    key={ch.id}
                    className="surface-card flex items-center gap-2.5 rounded-xl border px-3 py-2"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-bold text-main">
                          {ch.item.title}
                        </span>
                        <span
                          className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-1)' }}
                        >
                          {STATUS_LABELS[ch.item.status]}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-muted">{ch.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* ALWAYS-VISIBLE FLOATING MIC BUTTON (BOTTOM-RIGHT) WHEN SCROLLING */}
      <div className="fixed bottom-5 right-5 z-40">
        <button
          onClick={() => (isListening ? stopListening(true) : startListening())}
          disabled={isAnalyzing}
          className={`flex items-center gap-2.5 rounded-full px-5 py-3.5 text-sm font-bold text-white shadow-2xl transition active:scale-95 ${
            isListening
              ? 'animate-mic-glow bg-gradient-to-r from-rose-500 to-pink-600'
              : 'btn-accent hover:scale-105'
          }`}
          title={isListening ? 'Detener y organizar voz' : 'Hablar con el asistente'}
        >
          {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          <span>{isListening ? 'Escuchando...' : 'Hablar con IA'}</span>
        </button>
      </div>
    </>
  );
}
