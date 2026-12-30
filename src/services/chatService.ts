import type { ChatTurn, SupportedLanguage } from '../utils/chatValidation';

export class ChatApiError extends Error {
  public readonly code: string;
  public readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = 'ChatApiError';
    this.code = code;
    this.status = status;
  }
}

async function parseErrorResponse(res: Response): Promise<ChatApiError> {
  try {
    const data = (await res.json()) as { error?: string; message?: string };
    return new ChatApiError(
      data.error || 'REQUEST_FAILED',
      data.message || `Request failed with status ${res.status}`,
      res.status
    );
  } catch {
    return new ChatApiError('REQUEST_FAILED', `Request failed with status ${res.status}`, res.status);
  }
}

export async function sendChatMessage(params: {
  message: string;
  language: SupportedLanguage;
  history: ChatTurn[];
}): Promise<{ reply: string; language: SupportedLanguage }> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  const data = (await res.json()) as { reply?: string; language?: SupportedLanguage };
  if (!data.reply) {
    throw new ChatApiError('EMPTY_REPLY', 'Empty response from assistant.', 502);
  }
  return {
    reply: data.reply,
    language: data.language || params.language,
  };
}

export async function transcribeVoiceAudio(params: {
  audioBase64: string;
  mimeType: string;
  language: SupportedLanguage;
}): Promise<{ transcript: string; language: SupportedLanguage }> {
  const res = await fetch('/api/chat/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  const data = (await res.json()) as { transcript?: string; language?: SupportedLanguage };
  if (!data.transcript) {
    throw new ChatApiError('NO_SPEECH_DETECTED', 'No speech detected.', 422);
  }
  return {
    transcript: data.transcript,
    language: data.language || params.language,
  };
}

export async function synthesizeReplySpeech(params: {
  text: string;
  language: SupportedLanguage;
}): Promise<{ audioUrl: string; language: SupportedLanguage }> {
  const res = await fetch('/api/chat/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  const data = (await res.json()) as {
    audioBase64?: string;
    mimeType?: string;
    language?: SupportedLanguage;
  };
  if (!data.audioBase64) {
    throw new ChatApiError('EMPTY_AUDIO', 'No audio returned.', 502);
  }

  const mimeType = data.mimeType || 'audio/wav';
  const binary = atob(data.audioBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return {
    audioUrl: URL.createObjectURL(blob),
    language: data.language || params.language,
  };
}
