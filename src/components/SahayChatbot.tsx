import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Loader2,
  MessageCircle,
  Mic,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  ChatApiError,
  sendChatMessage,
  synthesizeReplySpeech,
  transcribeVoiceAudio,
} from '../services/chatService';
import type { ChatTurn, SupportedLanguage } from '../utils/chatValidation';

interface ChatMessageItem {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  language: SupportedLanguage;
  isVoiceInput?: boolean;
}

interface SahayChatbotProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onOpenPortalModal: () => void;
}

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function pickRecorderMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] ?? '' : result;
      if (!base64) reject(new Error('Could not encode recorded audio.'));
      else resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read recorded audio.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Safely renders assistant text with bullet-line breaks and no dangerouslySetInnerHTML.
 * Automatically adds an inline portal button when bbmptax.karnataka.gov.in is mentioned.
 */
function SafeMessageText({
  text,
  openPortalLabel,
  onOpenPortalModal,
}: {
  text: string;
  openPortalLabel: string;
  onOpenPortalModal: () => void;
}) {
  const mentionsPortal = /bbmptax\.karnataka\.gov\.in/i.test(text);
  const lines = text.split('\n').filter((line, idx, arr) => {
    // Collapse consecutive empty lines
    if (line.trim() === '' && arr[idx - 1]?.trim() === '') return false;
    return true;
  });

  return (
    <div className="space-y-1.5 text-sm leading-relaxed break-words">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;
        const cleanLine = line.replace(/\*\*/g, '');
        if (/^[-*•]\s+/.test(cleanLine)) {
          return (
            <div key={idx} className="flex items-start gap-2">
              <span className="font-extrabold text-civic shrink-0 mt-0.5">•</span>
              <span>{cleanLine.replace(/^[-*•]\s+/, '')}</span>
            </div>
          );
        }
        return <p key={idx}>{cleanLine}</p>;
      })}

      {mentionsPortal && (
        <button
          type="button"
          onClick={onOpenPortalModal}
          className="mt-2 min-h-[38px] px-3.5 py-1.5 nb-btn-sm bg-portal text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-portal-hover"
        >
          <span>{openPortalLabel}</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function SahayChatbot({
  isOpen,
  onOpen,
  onClose,
  onOpenPortalModal,
}: SahayChatbotProps) {
  const { language, t } = useLanguage();
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const audioObjectUrlRef = useRef<string | null>(null);

  const stopAudioPlayback = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.src = '';
      audioPlayerRef.current = null;
    }
    if (audioObjectUrlRef.current) {
      URL.revokeObjectURL(audioObjectUrlRef.current);
      audioObjectUrlRef.current = null;
    }
    setSpeakingMessageId(null);
    setLoadingAudioId(null);
  };

  const stopActiveRecordingStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopAudioPlayback();
      stopActiveRecordingStream();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore teardown error.
        }
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKey);
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => {
      document.removeEventListener('keydown', handleKey);
      window.clearTimeout(focusTimer);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending, isTranscribing, isOpen]);

  const mapChatErrorMessage = (err: unknown, kind: 'chat' | 'transcribe' | 'tts'): string => {
    if (err instanceof ChatApiError) {
      if (err.code === 'GEMINI_NOT_CONFIGURED') {
        return t.chatbot.errors.notConfigured;
      }
      return err.message;
    }
    if (kind === 'transcribe') return t.chatbot.errors.transcribeFailed;
    if (kind === 'tts') return t.chatbot.errors.ttsFailed;
    return t.chatbot.errors.chatFailed;
  };

  const playSpeechForMessage = async (msg: ChatMessageItem) => {
    if (speakingMessageId === msg.id) {
      stopAudioPlayback();
      return;
    }
    stopAudioPlayback();
    setErrorBanner(null);
    setLoadingAudioId(msg.id);

    try {
      const { audioUrl } = await synthesizeReplySpeech({
        text: msg.text,
        language: msg.language,
      });
      const audio = new Audio(audioUrl);
      audioPlayerRef.current = audio;
      audioObjectUrlRef.current = audioUrl;

      audio.onended = () => {
        stopAudioPlayback();
      };
      audio.onerror = () => {
        stopAudioPlayback();
        setErrorBanner(t.chatbot.errors.ttsFailed);
      };

      setLoadingAudioId(null);
      setSpeakingMessageId(msg.id);
      await audio.play();
    } catch (err) {
      stopAudioPlayback();
      setErrorBanner(mapChatErrorMessage(err, 'tts'));
    }
  };

  const handleSendText = async (
    rawText: string,
    options?: { fromVoice?: boolean; detectedLanguage?: SupportedLanguage }
  ) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    setErrorBanner(null);
    const activeLang = options?.detectedLanguage || language;
    const userMsg: ChatMessageItem = {
      id: makeId(),
      role: 'user',
      text: trimmed,
      language: activeLang,
      isVoiceInput: options?.fromVoice,
    };

    const historyTurns: ChatTurn[] = messages.slice(-10).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsSending(true);

    try {
      const { reply, language: replyLang } = await sendChatMessage({
        message: trimmed,
        language: activeLang,
        history: historyTurns,
      });
      const assistantMsg: ChatMessageItem = {
        id: makeId(),
        role: 'assistant',
        text: reply,
        language: replyLang,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (autoSpeak && options?.fromVoice) {
        void playSpeechForMessage(assistantMsg);
      }
    } catch (err) {
      setErrorBanner(mapChatErrorMessage(err, 'chat'));
    } finally {
      setIsSending(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleSendText(inputValue);
  };

  const handleStartRecording = async () => {
    if (isRecording || isTranscribing || isSending) return;
    setErrorBanner(null);
    stopAudioPlayback();

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setErrorBanner(t.chatbot.errors.micUnsupported);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const mimeType = pickRecorderMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stopActiveRecordingStream();
        setIsRecording(false);

        const actualMime = (recorder.mimeType || mimeType || 'audio/webm').split(';')[0] || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: actualMime });
        audioChunksRef.current = [];

        if (blob.size < 256) {
          return;
        }

        setIsTranscribing(true);
        try {
          const audioBase64 = await blobToBase64(blob);
          const { transcript, language: detectedLang } = await transcribeVoiceAudio({
            audioBase64,
            mimeType: actualMime,
            language,
          });
          setIsTranscribing(false);
          await handleSendText(transcript, { fromVoice: true, detectedLanguage: detectedLang });
        } catch (err) {
          setIsTranscribing(false);
          setErrorBanner(mapChatErrorMessage(err, 'transcribe'));
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      stopActiveRecordingStream();
      setIsRecording(false);
      setErrorBanner(t.chatbot.errors.micDenied);
    }
  };

  const handleStopRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
  };

  const handleClearChat = () => {
    stopAudioPlayback();
    setMessages([]);
    setErrorBanner(null);
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={onOpen}
        aria-label={t.chatbot.launcherLabel}
        title={t.chatbot.launcherLabel}
        data-testid="chatbot-launcher"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 rounded-2xl bg-civic text-white hover:bg-civic-hover shadow-[0_12px_28px_-8px_rgba(20,83,45,0.45)] border border-white/15 w-[54px] h-[54px] sm:w-auto sm:h-auto sm:px-4 sm:py-3 sm:min-h-[50px] inline-flex items-center justify-center gap-2.5 text-sm font-semibold cursor-pointer transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic focus-visible:ring-offset-2"
      >
        <span className="w-7 h-7 rounded-xl bg-white/15 text-canvas inline-flex items-center justify-center shrink-0">
          <MessageCircle className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        </span>
        <span className="hidden sm:inline whitespace-nowrap">{t.chatbot.launcherLabel}</span>
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={t.chatbot.title}
      data-testid="chatbot-drawer"
      className="fixed inset-0 sm:inset-auto sm:bottom-6 sm:right-6 z-50 sm:w-[420px] sm:h-[620px] sm:max-h-[84vh] flex flex-col bg-canvas border-0 sm:border sm:border-line sm:rounded-[22px] sm:shadow-[0_28px_60px_-20px_rgba(28,25,23,0.28)] overflow-hidden"
    >
      {/* Header */}
      <div className="bg-civic text-white px-5 py-4 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold leading-tight truncate">
            {t.chatbot.title}
          </h2>
          <p className="text-[11px] font-medium text-canvas/85 truncate mt-0.5">
            {t.chatbot.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (autoSpeak) stopAudioPlayback();
              setAutoSpeak((prev) => !prev);
            }}
            aria-pressed={autoSpeak}
            aria-label={autoSpeak ? t.chatbot.voiceModeOn : t.chatbot.voiceModeOff}
            title={autoSpeak ? t.chatbot.voiceModeOn : t.chatbot.voiceModeOff}
            className={`min-w-[36px] min-h-[36px] rounded-xl inline-flex items-center justify-center cursor-pointer transition-colors ${
              autoSpeak ? 'bg-white text-civic' : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            {autoSpeak ? (
              <Volume2 className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            )}
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearChat}
              aria-label={t.chatbot.clearChatLabel}
              title={t.chatbot.clearChatLabel}
              className="min-w-[36px] min-h-[36px] rounded-xl bg-white/15 text-white hover:bg-white/25 inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <Trash2 className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              stopAudioPlayback();
              onClose();
            }}
            aria-label={t.chatbot.closeLabel}
            className="min-w-[36px] min-h-[36px] rounded-xl bg-white/15 text-white hover:bg-white/25 inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Inline Safety Disclaimer */}
      <div className="bg-signal-soft px-4 py-2.5 border-b border-signal text-[11px] font-medium text-ochre leading-snug shrink-0">
        {t.chatbot.disclaimer}
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Welcome bubble */}
        <div className="nb-card-sm bg-white p-4 text-sm text-ink leading-relaxed max-w-[92%]">
          {t.chatbot.welcomeMessage}
        </div>

        {/* Starter Prompts */}
        {messages.length === 0 && (
          <div className="space-y-2.5 pt-1">
            <p className="text-xs font-semibold text-muted">
              {t.chatbot.quickPromptsHeading}
            </p>
            <div className="flex flex-wrap gap-2">
              {t.chatbot.quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => void handleSendText(prompt)}
                  className="text-left rounded-xl bg-civic-soft border border-civic-border text-civic hover:bg-civic hover:text-white px-3.5 py-2 text-xs font-medium leading-snug cursor-pointer transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message List */}
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const isSpeaking = speakingMessageId === msg.id;
          const isLoadingAudio = loadingAudioId === msg.id;
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-3 shadow-[0_4px_14px_-8px_rgba(28,25,23,0.12)] ${
                  isUser
                    ? 'bg-civic text-white font-medium'
                    : 'bg-white border border-line text-ink'
                }`}
              >
                {isUser ? (
                  <p className="text-sm leading-relaxed break-words flex items-center gap-1.5">
                    {msg.isVoiceInput && (
                      <Mic className="w-3.5 h-3.5 text-signal shrink-0" strokeWidth={2} aria-hidden="true" />
                    )}
                    <span>{msg.text}</span>
                  </p>
                ) : (
                  <SafeMessageText
                    text={msg.text}
                    openPortalLabel={t.chatbot.openPortalInline}
                    onOpenPortalModal={onOpenPortalModal}
                  />
                )}
              </div>

              {!isUser && (
                <button
                  type="button"
                  onClick={() => void playSpeechForMessage(msg)}
                  className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border border-line bg-white hover:bg-civic-soft hover:text-civic text-[11px] font-semibold text-body cursor-pointer transition-colors"
                >
                  {isLoadingAudio ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                      <span>{t.chatbot.generatingAudioLabel}</span>
                    </>
                  ) : isSpeaking ? (
                    <>
                      <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                      <span>{t.chatbot.stopAudioLabel}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
                      <span>{t.chatbot.listenLabel}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}

        {/* Status Indicators */}
        {(isTranscribing || isSending) && (
          <div className="nb-card-sm bg-civic-soft border-civic-border px-4 py-2.5 text-xs font-semibold text-civic inline-flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-civic shrink-0" aria-hidden="true" />
            <span>{isTranscribing ? t.chatbot.transcribingStatus : t.chatbot.thinkingLabel}</span>
          </div>
        )}

        {errorBanner && (
          <div
            role="alert"
            className="rounded-2xl bg-danger-soft border border-danger-border px-4 py-3 text-xs font-medium text-danger flex items-start gap-2.5 leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
            <span>{errorBanner}</span>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Recording status strip */}
      {isRecording && (
        <div className="px-4 py-2.5 bg-civic-soft border-t border-civic-border flex items-center justify-between gap-2 text-xs font-semibold text-civic shrink-0">
          <span className="inline-flex items-center gap-2">
            <Mic className="w-4 h-4 text-danger" strokeWidth={2} aria-hidden="true" />
            <span>{t.chatbot.recordingStatus}</span>
          </span>
          <button
            type="button"
            onClick={handleStopRecording}
            className="rounded-xl bg-danger text-white px-3 py-1 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Square className="w-3 h-3 fill-current" aria-hidden="true" />
            <span>{t.chatbot.stopVoiceLabel}</span>
          </button>
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleFormSubmit}
        className="p-3 bg-white border-t border-line flex items-center gap-2 shrink-0"
      >
        <button
          type="button"
          onClick={isRecording ? handleStopRecording : () => void handleStartRecording()}
          disabled={isTranscribing || isSending}
          aria-label={isRecording ? t.chatbot.stopVoiceLabel : t.chatbot.startVoiceLabel}
          title={isRecording ? t.chatbot.stopVoiceLabel : t.chatbot.startVoiceLabel}
          className={`min-w-[44px] min-h-[44px] rounded-xl border inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors disabled:opacity-50 ${
            isRecording
              ? 'bg-danger border-danger text-white'
              : 'bg-civic-soft border-civic-border text-civic hover:bg-civic hover:text-white'
          }`}
        >
          {isRecording ? (
            <Square className="w-4 h-4 fill-current" aria-hidden="true" />
          ) : (
            <Mic className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          )}
        </button>

        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={t.chatbot.inputPlaceholder}
          disabled={isRecording || isTranscribing}
          maxLength={1500}
          className="flex-1 min-w-0 min-h-[44px] nb-input px-3 py-2 text-sm font-medium text-ink disabled:bg-slate-100"
        />

        <button
          type="submit"
          disabled={!inputValue.trim() || isSending || isRecording || isTranscribing}
          aria-label={t.chatbot.sendLabel}
          className="min-w-[44px] min-h-[44px] nb-btn-sm bg-civic text-white hover:bg-civic-hover inline-flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
