import type {
  MediaItem,
  MediaStatus,
  MediaType,
  VoiceAnalysisResult,
  VoiceParsedAction,
} from '../types/media';

interface TitleAlias {
  patterns: RegExp[];
  canonical: string;
  spanishTitle: string;
  type: MediaType;
}

const KNOWN_TITLES: TitleAlias[] = [
  {
    patterns: [/diarios?\s+de\s+vampiros?/i, /vampire\s+diaries/i],
    canonical: 'The Vampire Diaries',
    spanishTitle: 'Diarios de Vampiro',
    type: 'series',
  },
  {
    patterns: [/one\s+punch\s*(man|menos|men)?/i],
    canonical: 'One Punch Man',
    spanishTitle: 'One Punch Man',
    type: 'anime',
  },
  {
    patterns: [/ataque\s+a\s+los\s+titanes/i, /attack\s+on\s+titan/i, /shingeki\s+no\s+kyojin/i],
    canonical: 'Attack on Titan',
    spanishTitle: 'Ataque a los Titanes',
    type: 'anime',
  },
  {
    patterns: [/\bdark\b/i],
    canonical: 'Dark',
    spanishTitle: 'Dark',
    type: 'series',
  },
  {
    patterns: [/death\s+note/i, /\bdeal\s+note\b/i],
    canonical: 'Death Note',
    spanishTitle: 'Death Note',
    type: 'anime',
  },
  {
    patterns: [/jujutsu\s+kaisen/i],
    canonical: 'Jujutsu Kaisen',
    spanishTitle: 'Jujutsu Kaisen',
    type: 'anime',
  },
  {
    patterns: [/solo\s+leveling/i],
    canonical: 'Solo Leveling',
    spanishTitle: 'Solo Leveling',
    type: 'anime',
  },
  {
    patterns: [/demon\s+slayer/i, /kimetsu\s+no\s+yaiba/i, /guardianes\s+de\s+la\s+noche/i],
    canonical: 'Demon Slayer: Kimetsu no Yaiba',
    spanishTitle: 'Demon Slayer',
    type: 'anime',
  },
  {
    patterns: [/chainsaw\s+man/i, /el\s+hombre\s+motosierra/i],
    canonical: 'Chainsaw Man',
    spanishTitle: 'Chainsaw Man',
    type: 'anime',
  },
  {
    patterns: [/one\s+piece/i],
    canonical: 'One Piece',
    spanishTitle: 'One Piece',
    type: 'anime',
  },
  {
    patterns: [/naruto\s+shippuden/i, /\bnaruto\b/i],
    canonical: 'Naruto Shippuden',
    spanishTitle: 'Naruto',
    type: 'anime',
  },
  {
    patterns: [/dragon\s+ball/i],
    canonical: 'Dragon Ball Super',
    spanishTitle: 'Dragon Ball',
    type: 'anime',
  },
  {
    patterns: [/stranger\s+things/i],
    canonical: 'Stranger Things',
    spanishTitle: 'Stranger Things',
    type: 'series',
  },
  {
    patterns: [/breaking\s+bad/i],
    canonical: 'Breaking Bad',
    spanishTitle: 'Breaking Bad',
    type: 'series',
  },
  {
    patterns: [/the\s+last\s+of\s+us/i],
    canonical: 'The Last of Us',
    spanishTitle: 'The Last of Us',
    type: 'series',
  },
  {
    patterns: [/dan\s*da\s*dan/i],
    canonical: 'DAN DA DAN',
    spanishTitle: 'Dandadan',
    type: 'anime',
  },
  {
    patterns: [/frieren/i],
    canonical: "Frieren: Beyond Journey's End",
    spanishTitle: 'Frieren',
    type: 'anime',
  },
  {
    patterns: [/hunter\s*x\s*hunter/i, /cazador\s*x/i],
    canonical: 'Hunter x Hunter',
    spanishTitle: 'Hunter x Hunter',
    type: 'anime',
  },
  {
    patterns: [/vinland\s+saga/i],
    canonical: 'Vinland Saga',
    spanishTitle: 'Vinland Saga',
    type: 'anime',
  },
  {
    patterns: [/bleach/i],
    canonical: 'Bleach: Thousand-Year Blood War',
    spanishTitle: 'Bleach',
    type: 'anime',
  },
  {
    patterns: [/juego\s+de\s+tronos/i, /game\s+of\s+thrones/i],
    canonical: 'Game of Thrones',
    spanishTitle: 'Juego de Tronos',
    type: 'series',
  },
  {
    patterns: [/la\s+casa\s+de\s+papel/i, /money\s+heist/i],
    canonical: 'Money Heist',
    spanishTitle: 'La Casa de Papel',
    type: 'series',
  },
  {
    patterns: [/invencible/i, /invincible/i],
    canonical: 'Invincible',
    spanishTitle: 'Invencible',
    type: 'series',
  },
  {
    patterns: [/arcane/i],
    canonical: 'Arcane',
    spanishTitle: 'Arcane',
    type: 'series',
  },
];

const MONTHS_ES: Record<string, number> = {
  enero: 1,
  febrero: 2,
  marzo: 3,
  abril: 4,
  mayo: 5,
  junio: 6,
  julio: 7,
  agosto: 8,
  septiembre: 9,
  setiembre: 9,
  octubre: 10,
  noviembre: 11,
  diciembre: 12,
};

function parseSpanishDateFromText(text: string): string | undefined {
  const inDays = text.match(/en\s+(\d{1,3})\s+d[ií]as?/i);
  if (inDays) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + Number(inDays[1]));
    return d.toISOString().slice(0, 10);
  }
  if (/\bmañana\b/i.test(text)) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }
  const dateMatch = text.match(
    /(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)(?:\s+de\s+(\d{4}))?/i
  );
  if (dateMatch) {
    const day = Number(dateMatch[1]);
    const month = MONTHS_ES[dateMatch[2].toLowerCase()];
    const now = new Date();
    let year = dateMatch[3] ? Number(dateMatch[3]) : now.getFullYear();
    const candidate = new Date(year, month - 1, day, 12, 0, 0);
    if (!dateMatch[3] && candidate.getTime() < now.getTime() - 86400000) {
      year += 1;
    }
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
  return undefined;
}

function detectStatus(clause: string): { status: MediaStatus; reason: string } {
  const lower = clause.toLowerCase();

  if (
    /esperando\s+(?:que\s+(?:salga|venga|traiga)n?\s+)?(?:nuevos?\s+)?cap[ií]tulos?|esperando\s+episodios?|en\s+emisi[oó]n|cada\s+semana/i.test(
      lower
    )
  ) {
    return { status: 'waiting_episodes', reason: 'Detectado esperando nuevos capítulos' };
  }

  if (
    /esperando\s+(?:que\s+(?:salga|venga|traiga)n?\s+)?(?:la\s+)?(?:nueva|pr[oó]xima|otra|segunda|tercera|cuarta|quinta|\d+)?\s*temporadas?|nueva\s+temporada|sale\s+(?:el|en|mañana)/i.test(
      lower
    )
  ) {
    return { status: 'waiting_season', reason: 'Detectado esperando nueva temporada' };
  }

  if (
    /me\s+falt[oó]|me\s+falta|inconclus|voy\s+(?:en|por)|me\s+qued[eé]|estoy\s+viendo|empec[eé]|temporada\s+\d+.*cap[ií]tulo\s+\d+|cap[ií]tulo\s+\d+|episodio\s+\d+/i.test(
      lower
    )
  ) {
    return { status: 'in_progress', reason: 'Detectado progreso parcial / inconcluso' };
  }

  if (
    /no\s+l[oa]\s+he\s+visto|no\s+he\s+visto|quiero\s+ver|pendiente|por\s+ver|apunta|agrega|tengo\s+ganas\s+de\s+ver|me\s+recomendaron/i.test(
      lower
    )
  ) {
    return { status: 'pending', reason: 'Detectado como pendiente por ver' };
  }

  if (
    /l[oa]\s+vi\s+complet|ya\s+l[oa]\s+vi|ya\s+l[oa]\s+termin[eé]|termin[eé]\s+de\s+ver|completad|visto\s+completo|me\s+encant[oó]/i.test(
      lower
    )
  ) {
    return { status: 'completed', reason: 'Detectado como visto completo' };
  }

  return { status: 'pending', reason: 'Clasificado como pendiente por defecto' };
}

function extractNumbers(clause: string): { season?: number; episode?: number } {
  const sMatch = clause.match(/(?:temporada|temp\.?|season|t)\s*#?\s*(\d{1,2})/i);
  const eMatch = clause.match(/(?:cap[ií]tulo|cap\.?|episodio|ep\.?|e)\s*#?\s*(\d{1,4})/i);
  return {
    season: sMatch ? Number(sMatch[1]) : undefined,
    episode: eMatch ? Number(eMatch[1]) : undefined,
  };
}

function cleanFreeTitle(clause: string): string {
  let cleaned = clause
    .replace(/^(?:y|adem[aá]s|tambi[eé]n|bueno|mira|eh|este|pues)\s+/i, '')
    .replace(
      /\b(?:quiero\s+ver|apunta|agrega|a[ñn]ade|pon|estoy\s+viendo|ya\s+vi|ya\s+termin[eé]|termin[eé]\s+de\s+ver|no\s+he\s+visto|esperando\s+nueva\s+temporada\s+de|esperando\s+cap[ií]tulos\s+de)\b/gi,
      ''
    )
    .replace(/\b(?:la\s+serie\s+de|el\s+anime\s+de|la\s+serie|el\s+anime|el\s+video\s+de)\b/gi, '')
    .replace(
      /\b(?:la\s+voy|lo\s+voy|voy\s+en|voy\s+por|me\s+qued[eé]|me\s+falt[oó]|me\s+falta|no\s+l[oa]\s+he\s+visto|l[oa]\s+vi|ya\s+l[oa]|esperando|temporada\s+\d+|cap[ií]tulo\s+\d+|episodio\s+\d+|sale\s+el\s+.*|en\s+\d+\s+d[ií]as?).*$/i,
      ''
    )
    .replace(/[.,;:!?¿¡]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

function handleLocalQuery(transcript: string, existing: MediaItem[]): string | null {
  const lower = transcript.toLowerCase().trim();
  const isQuestion =
    lower.includes('?') ||
    /^(?:qu[eé]|cu[aá]ndo|cu[aá]ntos|cu[aá]les|d[oó]nde|dime)\b/i.test(lower);

  if (!isQuestion) return null;

  if (/pendiente|por\s+ver/i.test(lower)) {
    const list = existing.filter((i) => i.status === 'pending');
    if (list.length === 0) return 'No tienes series ni animes pendientes por ver en este momento.';
    return `Tienes ${list.length} pendientes por ver: ${list.map((i) => i.title).join(', ')}.`;
  }

  if (/progreso|viendo|inconclus|qued[eé]/i.test(lower)) {
    const list = existing.filter((i) => i.status === 'in_progress');
    if (list.length === 0) return 'No tienes nada marcado en progreso ahora mismo.';
    return `En progreso (${list.length}): ${list
      .map((i) => `${i.title} (T${i.currentSeason} Cap. ${i.currentEpisode})`)
      .join(' · ')}.`;
  }

  if (/estreno|sale|pr[oó]xim|temporada|cap[ií]tulo/i.test(lower)) {
    const upcoming = existing
      .filter((i) => i.nextReleaseDate)
      .sort((a, b) => (a.nextReleaseDate || '').localeCompare(b.nextReleaseDate || ''));
    if (upcoming.length === 0) return 'Aún no hay fechas próximas de estreno registradas.';
    return `Próximos estrenos: ${upcoming
      .map((i) => `${i.title} (${i.nextReleaseDate}${i.nextReleaseLabel ? ` · ${i.nextReleaseLabel}` : ''})`)
      .join(' | ')}.`;
  }

  if (/complet|termin|visto/i.test(lower)) {
    const list = existing.filter((i) => i.status === 'completed');
    return `Llevas ${list.length} completados: ${list.map((i) => i.title).join(', ') || 'ninguno todavía'}.`;
  }

  return `Tienes ${existing.length} títulos organizados en total: ${
    existing.filter((i) => i.status === 'in_progress').length
  } en progreso, ${
    existing.filter((i) => i.status === 'waiting_season' || i.status === 'waiting_episodes').length
  } esperando estrenos, ${existing.filter((i) => i.status === 'pending').length} pendientes y ${
    existing.filter((i) => i.status === 'completed').length
  } completos.`;
}

function splitSpeechIntoClauses(transcript: string): string[] {
  // First split by punctuation / newlines
  const rawSegments = transcript
    .split(/[\n.;]+|,\s*(?=[a-zA-ZÁÉÍÓÚáéíóúñÑ])/g)
    .map((s) => s.trim())
    .filter(Boolean);

  // Also split long run-on speech when another known title starts mid-sentence
  const clauses: string[] = [];
  for (const seg of rawSegments) {
    const matches: { index: number }[] = [];
    for (const kt of KNOWN_TITLES) {
      for (const pat of kt.patterns) {
        const g = new RegExp(pat.source, 'gi');
        let m: RegExpExecArray | null;
        while ((m = g.exec(seg)) !== null) {
          if (m.index > 10) {
            matches.push({ index: m.index });
          }
        }
      }
    }
    if (matches.length === 0) {
      clauses.push(seg);
      continue;
    }
    const cuts = Array.from(new Set(matches.map((m) => m.index))).sort((a, b) => a - b);
    let prev = 0;
    for (const cut of cuts) {
      const part = seg.slice(prev, cut).trim();
      if (part.length > 3) clauses.push(part);
      prev = cut;
    }
    const tail = seg.slice(prev).trim();
    if (tail.length > 2) clauses.push(tail);
  }

  return clauses;
}

export function analyzeVoiceLocally(
  transcript: string,
  existing: MediaItem[]
): VoiceAnalysisResult {
  const queryAnswer = handleLocalQuery(transcript, existing);
  if (queryAnswer) {
    return {
      transcript,
      engine: 'local-nlp',
      summary: 'Consulta respondida con tu catálogo actual',
      actions: [],
      queryAnswer,
    };
  }

  const clauses = splitSpeechIntoClauses(transcript);
  const actions: VoiceParsedAction[] = [];

  for (const clause of clauses) {
    if (clause.length < 3) continue;

    // 1. Check known aliases
    let matchedAlias: TitleAlias | undefined;
    for (const kt of KNOWN_TITLES) {
      if (kt.patterns.some((p) => p.test(clause))) {
        matchedAlias = kt;
        break;
      }
    }

    // 2. Check existing catalog titles
    let matchedExisting: MediaItem | undefined;
    if (!matchedAlias) {
      const lowerClause = clause.toLowerCase();
      matchedExisting = existing.find(
        (item) =>
          lowerClause.includes(item.title.toLowerCase()) ||
          (item.spanishTitle && lowerClause.includes(item.spanishTitle.toLowerCase()))
      );
    }

    const title = matchedAlias?.canonical || matchedExisting?.title || cleanFreeTitle(clause);
    if (!title || title.length < 2) continue;

    const { status, reason } = detectStatus(clause);
    const { season, episode } = extractNumbers(clause);
    const releaseDate = parseSpanishDateFromText(clause);

    const isSeriesCue = /\bserie\b/i.test(clause);
    const isAnimeCue = /\banime\b/i.test(clause);
    const isMovieCue = /\bpel[ií]cula\b/i.test(clause);

    const type: MediaType =
      matchedAlias?.type ||
      matchedExisting?.type ||
      (isMovieCue ? 'movie' : isAnimeCue ? 'anime' : isSeriesCue ? 'series' : 'anime');

    let nextReleaseLabel: string | undefined;
    if (releaseDate || status === 'waiting_season' || status === 'waiting_episodes') {
      const chapCount = clause.match(/(\d+)\s+(?:nuevos?\s+)?cap[ií]tulos?/i);
      if (chapCount) {
        nextReleaseLabel = `${chapCount[1]} nuevos capítulos`;
      } else if (status === 'waiting_season') {
        nextReleaseLabel = 'Nueva temporada';
      } else if (status === 'waiting_episodes') {
        nextReleaseLabel = 'Nuevos capítulos';
      }
    }

    const isDelete = /\b(?:elimina|borra|quita)\b/i.test(clause);

    actions.push({
      action: isDelete ? 'delete' : 'upsert',
      title,
      spanishTitle: matchedAlias?.spanishTitle,
      type,
      status,
      currentSeason: season,
      currentEpisode: episode,
      nextReleaseDate: releaseDate,
      nextReleaseLabel,
      notes: clause.trim(),
      reason,
    });
  }

  return {
    transcript,
    engine: 'local-nlp',
    summary:
      actions.length > 0
        ? `Se analizaron ${actions.length} título(s) desde tu nota de voz.`
        : 'No pude identificar un título claro. Prueba diciendo el nombre de la serie y en qué estado está.',
    actions,
  };
}

export async function analyzeVoiceWithGemini(
  transcript: string,
  existing: MediaItem[],
  apiKey: string
): Promise<VoiceAnalysisResult> {
  const catalogSummary = existing
    .map(
      (i) =>
        `- ${i.title} (${i.type}, estado: ${i.status}, T${i.currentSeason} E${i.currentEpisode}${
          i.nextReleaseDate ? `, próximo estreno: ${i.nextReleaseDate}` : ''
        })`
    )
    .join('\n');

  const today = new Date().toISOString().slice(0, 10);

  const prompt = `Eres el asistente IA de Mis Notas, experto en anime y series.
Hoy es ${today}.
Catálogo actual del usuario:
${catalogSummary || '(vacío)'}

El usuario acaba de hablar de forma casual en español:
"""
${transcript}
"""

Analiza lo que dijo. Puede mencionar 1 o varios animes/series a la vez, con errores de transcripción de voz (ej. "diario de vampiro" -> "The Vampire Diaries", "one punch menos" -> "One Punch Man", "ataque a los titanes" -> "Attack on Titan").
Devuelve SOLO un JSON válido con esta estructura exacta:
{
  "summary": "Resumen breve en español de lo que entendiste",
  "queryAnswer": "Si el usuario hizo una pregunta sobre su lista, respóndela aquí; si no, null",
  "actions": [
    {
      "action": "upsert" | "delete",
      "title": "Título oficial en inglés o más reconocido",
      "spanishTitle": "Título común en español si aplica",
      "type": "anime" | "series" | "movie",
      "status": "in_progress" | "waiting_season" | "waiting_episodes" | "pending" | "completed",
      "currentSeason": número opcional,
      "currentEpisode": número opcional,
      "nextReleaseDate": "YYYY-MM-DD opcional si mencionó fecha o días",
      "nextReleaseLabel": "Descripción breve del estreno si aplica",
      "notes": "Nota breve resumiendo lo que dijo el usuario",
      "reason": "Por qué lo clasificaste en ese estado"
    }
  ]
}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey.trim()
    )}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini API error (${res.status})`);
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error('Respuesta vacía de Gemini');

  const parsed = JSON.parse(rawText);
  return {
    transcript,
    engine: 'gemini',
    summary: parsed.summary || 'Análisis completado con Gemini AI',
    queryAnswer: parsed.queryAnswer || undefined,
    actions: Array.isArray(parsed.actions) ? parsed.actions : [],
  };
}

export async function analyzeVoiceNote(
  transcript: string,
  existing: MediaItem[],
  geminiApiKey?: string
): Promise<VoiceAnalysisResult> {
  if (geminiApiKey && geminiApiKey.trim().length > 10) {
    try {
      return await analyzeVoiceWithGemini(transcript, existing, geminiApiKey);
    } catch (err) {
      console.warn('Gemini fallback to local NLP:', err);
    }
  }
  return analyzeVoiceLocally(transcript, existing);
}
