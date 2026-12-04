import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  History,
  Loader2,
  Lock,
  MessageSquarePlus,
  Paperclip,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import type { DashboardPatient, MedvexRole } from '../../data/dashboardData';
import type { EPrescriptionRecord } from '../../utils/ePrescriptions';
import type { LabDiagnosticOrder } from '../../utils/labImaging';
import {
  AI_CAPABILITY_CARDS,
  AI_SUGGESTED_PROMPTS,
  applyDraftDecision,
  buildPatientContextSummary,
  createNewConversation,
  formatClockTime,
  INITIAL_AI_CONVERSATIONS,
  isRoleAuthorizedForClinicalAi,
  parseAssistantBullets,
  type AiChatMessage,
  type AiConversationThread,
  type AiDraftStatus,
} from '../../utils/aiAssistant';

interface AiAssistantViewProps {
  role: MedvexRole;
  clinicianName: string;
  patients: DashboardPatient[];
  labOrders: LabDiagnosticOrder[];
  prescriptions: EPrescriptionRecord[];
  onGoDashboard: () => void;
  onOpenPatientProfile: (patientId: string) => void;
  onNotify: (message: string) => void;
}

function getDraftBadgeClass(status: AiDraftStatus): string {
  switch (status) {
    case 'approved':
      return 'bg-light-success-container text-light-on-success-container';
    case 'rejected':
      return 'bg-light-error-container text-light-on-error-container';
    case 'saved':
      return 'bg-light-secondary-container text-light-on-secondary-container';
    case 'pending':
    default:
      return 'bg-light-warning-container text-light-on-warning-container';
  }
}

function getDraftBadgeLabel(status: AiDraftStatus): string {
  switch (status) {
    case 'approved':
      return 'Approved by Clinician';
    case 'rejected':
      return 'Rejected';
    case 'saved':
      return 'Saved Locally';
    case 'pending':
    default:
      return 'Pending Clinician Review';
  }
}

export function AiAssistantView({
  role,
  clinicianName,
  patients,
  labOrders,
  prescriptions,
  onGoDashboard,
  onOpenPatientProfile,
  onNotify,
}: AiAssistantViewProps) {
  const [conversations, setConversations] = useState<AiConversationThread[]>(
    INITIAL_AI_CONVERSATIONS,
  );
  const [activeConvId, setActiveConvId] = useState<string>(
    INITIAL_AI_CONVERSATIONS[0].id,
  );
  const [selectedPatientId, setSelectedPatientId] = useState<string | 'none'>('#MV-4821');
  const [attachContext, setAttachContext] = useState(true);
  const [chatInput, setChatInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [serviceError, setServiceError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);

  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [clearModalOpen, setClearModalOpen] = useState(false);

  const chatInputRef = useRef<HTMLInputElement>(null);

  const isAuthorized = isRoleAuthorizedForClinicalAi(role);
  const activeConversation =
    conversations.find((c) => c.id === activeConvId) ?? conversations[0];

  const activePatientContext = buildPatientContextSummary(
    selectedPatientId,
    patients,
    labOrders,
    prescriptions,
  );

  useEffect(() => {
    if (!historyModalOpen && !clearModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHistoryModalOpen(false);
        setClearModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyModalOpen, clearModalOpen]);

  const updateActiveConversation = (
    updater: (conv: AiConversationThread) => AiConversationThread,
  ) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === activeConversation.id ? updater(c) : c)),
    );
  };

  const submitPromptToServer = async (
    rawPrompt: string,
    options?: { skipUserMessageAppend?: boolean; targetConvId?: string },
  ) => {
    const prompt = rawPrompt.trim();
    if (!prompt || isGenerating) return;

    const targetId = options?.targetConvId ?? activeConversation.id;
    const nowTime = formatClockTime();

    setServiceError(null);
    setLastFailedPrompt(null);

    if (!options?.skipUserMessageAppend) {
      const userMessage: AiChatMessage = {
        id: `msg-u-${Date.now()}`,
        role: 'user',
        sender: clinicianName,
        timestamp: nowTime,
        text: prompt,
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? {
                ...c,
                updatedAt: `Today · ${nowTime}`,
                messages: [...c.messages, userMessage],
              }
            : c,
        ),
      );
      setChatInput('');
    }

    setIsGenerating(true);

    try {
      const targetConv =
        conversations.find((c) => c.id === targetId) ?? activeConversation;

      const response = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          role,
          clinicianName,
          attachPatientContext: attachContext,
          patientContext: attachContext ? activePatientContext : null,
          history: targetConv.messages.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        text?: string;
        sources?: string[];
        error?: string;
      };

      if (!response.ok || !payload.text) {
        const msg =
          payload.error ||
          'AI assistant service temporarily unavailable. Clinical records remain accessible directly.';
        setServiceError(msg);
        setLastFailedPrompt(prompt);
        return;
      }

      const parsed = parseAssistantBullets(payload.text);
      const replyTime = formatClockTime();
      const assistantMessage: AiChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        sender: 'MEDVEX AI Assistant',
        timestamp: replyTime,
        heading: parsed.heading ?? 'Summary from Authorized Records',
        bullets: parsed.bullets.length > 0 ? parsed.bullets : undefined,
        text: payload.text,
        sources:
          payload.sources && payload.sources.length > 0
            ? payload.sources
            : attachContext && activePatientContext
              ? activePatientContext.sourcesUsed.map((s) => s.split(' ')[0])
              : ['Clinical Reference'],
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? {
                ...c,
                updatedAt: `Today · ${replyTime}`,
                messages: [...c.messages, assistantMessage],
                draft: {
                  status: 'pending',
                  content: payload.text as string,
                  auditText: `Audit: Draft updated ${replyTime} · Awaiting ${clinicianName}`,
                },
              }
            : c,
        ),
      );
      onNotify('Draft response generated from authorized records.');
    } catch {
      setServiceError(
        'AI assistant service temporarily unavailable. Clinical records remain accessible directly.',
      );
      setLastFailedPrompt(prompt);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitPromptToServer(chatInput);
  };

  const handleSelectPromptTemplate = (promptText: string) => {
    const resolvedPrompt =
      activePatientContext && promptText.includes('Hannah Abbott')
        ? promptText.replace('Hannah Abbott', activePatientContext.name)
        : promptText;
    setChatInput(resolvedPrompt);
    chatInputRef.current?.focus();
  };

  const handleNewConversation = () => {
    const nextThread = createNewConversation(
      activePatientContext,
      clinicianName,
      conversations.length + 1,
    );
    setConversations((prev) => [nextThread, ...prev]);
    setActiveConvId(nextThread.id);
    setServiceError(null);
    setLastFailedPrompt(null);
    setChatInput('');
    onNotify('Started a new clinical support conversation.');
  };

  const handleConfirmClearChat = () => {
    setClearModalOpen(false);
    setServiceError(null);
    setLastFailedPrompt(null);
    updateActiveConversation((conv) => ({
      ...conv,
      messages: [],
      updatedAt: `Cleared · ${formatClockTime()}`,
    }));
    onNotify('Current chat view cleared. EHR records remain unchanged.');
  };

  const handleDraftAction = (decision: 'approve' | 'reject' | 'save') => {
    updateActiveConversation((conv) => ({
      ...conv,
      draft: applyDraftDecision(conv.draft, decision, clinicianName),
    }));
    if (decision === 'approve') {
      onNotify('AI draft approved and logged in audit trail.');
    } else if (decision === 'reject') {
      onNotify('AI draft rejected.');
    } else {
      onNotify('Draft saved locally.');
    }
  };

  const handleCopyMessage = async (msg: AiChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.text);
    } catch {
      // Clipboard API may be unavailable in headless environments
    }
    setCopiedMessageId(msg.id);
    onNotify('AI draft response copied to clipboard.');
    window.setTimeout(() => {
      setCopiedMessageId((prev) => (prev === msg.id ? null : prev));
    }, 2000);
  };

  const handleRegenerate = (assistantIdx: number) => {
    const priorUserMsg = [...activeConversation.messages.slice(0, assistantIdx)]
      .reverse()
      .find((m) => m.role === 'user');
    const promptToRun =
      priorUserMsg?.text ??
      AI_CAPABILITY_CARDS[0].prompt;
    void submitPromptToServer(promptToRun, { skipUserMessageAppend: true });
  };

  const handlePatientContextChange = (nextId: string) => {
    setSelectedPatientId(nextId);
    const nextCtx = buildPatientContextSummary(
      nextId,
      patients,
      labOrders,
      prescriptions,
    );
    updateActiveConversation((conv) => ({
      ...conv,
      patientId: nextId,
      title: nextCtx
        ? `${nextCtx.label} · Clinical Support`
        : 'General Clinical Reference · No Patient Selected',
      sourcesUsed: nextCtx ? nextCtx.sourcesUsed : ['No patient chart attached'],
      missingInfo: nextCtx
        ? nextCtx.missingInfo
        : 'Select an active patient record to review patient-specific documentation gaps.',
    }));
  };

  const displayedSources =
    activePatientContext?.sourcesUsed ?? activeConversation.sourcesUsed;
  const displayedMissingInfo =
    activePatientContext?.missingInfo ?? activeConversation.missingInfo;

  return (
    <div className="flex flex-col gap-5">
      {/* Page Header */}
      <section className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-[12px] text-light-on-surface-variant">
            <button
              type="button"
              onClick={onGoDashboard}
              className="hover:text-light-primary hover:underline cursor-pointer"
            >
              Dashboard
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface font-medium">AI Assistant</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-headline text-[24px] sm:text-[30px] leading-[36px] font-semibold tracking-[-0.5px] text-light-on-surface">
              AI Assistant
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-success-container text-light-on-success-container text-[11px] font-medium">
              <span
                className="w-2 h-2 rounded-full bg-light-success"
                aria-hidden="true"
              />
              <span>AI Online · Support Mode</span>
            </span>
          </div>
          <p className="text-[14px] text-light-on-surface-variant">
            AI-powered support for healthcare workflows
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setHistoryModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] font-medium hover:bg-light-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
          >
            <History className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
            <span>Conversation History</span>
          </button>

          <button
            type="button"
            onClick={handleNewConversation}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium shadow-xs hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
          >
            <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
            <span>New Conversation</span>
          </button>
        </div>
      </section>

      {/* 5 AI Capability Quick Cards */}
      <section
        aria-label="AI Assistant capabilities"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3"
      >
        {AI_CAPABILITY_CARDS.map((card, index) => (
          <button
            key={card.id}
            type="button"
            disabled={!isAuthorized}
            onClick={() => handleSelectPromptTemplate(card.prompt)}
            className={`text-left rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-2.5 sm:p-3 hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              index === AI_CAPABILITY_CARDS.length - 1
                ? 'col-span-2 sm:col-span-1'
                : ''
            }`}
          >
            <div className="text-[12px] sm:text-[13px] font-semibold text-light-on-surface">
              {card.title}
            </div>
            <div className="text-[11px] sm:text-[12px] text-light-on-surface-variant mt-0.5">
              {card.subtitle}
            </div>
          </button>
        ))}
      </section>

      {/* Role-Based Access Denied State */}
      {!isAuthorized && (
        <section
          role="alert"
          className="rounded-md border border-light-warning bg-light-warning-container/60 p-4 flex items-center gap-3 text-light-on-warning-container"
        >
          <Lock className="w-5 h-5 shrink-0" aria-hidden="true" />
          <div className="text-[13px] font-medium">
            Access Denied: Your current role ({role}) does not have permission to view
            restricted patient clinical records in the AI Assistant.
          </div>
        </section>
      )}

      {/* Service Error Banner with Retry */}
      {isAuthorized && serviceError && (
        <section
          role="alert"
          className="rounded-md border border-light-error bg-light-error-container/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-light-on-error-container">
            <AlertCircle className="w-5 h-5 text-light-error shrink-0" aria-hidden="true" />
            <span className="text-[13px] font-medium">{serviceError}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {lastFailedPrompt && (
              <button
                type="button"
                disabled={isGenerating}
                onClick={() =>
                  void submitPromptToServer(lastFailedPrompt, {
                    skipUserMessageAppend: true,
                  })
                }
                className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-50"
              >
                Retry
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setServiceError(null);
                setLastFailedPrompt(null);
              }}
              aria-label="Dismiss error banner"
              className="px-2.5 py-1.5 rounded border border-light-error/30 text-light-on-error-container text-[12px] font-medium hover:bg-light-error-container cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </section>
      )}

      {/* Main Grid: Chat + Draft Review (Left 8) & Patient Context + Source Transparency (Right 4) */}
      {isAuthorized && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* LEFT: Chat Interface & AI Draft Review */}
          <div className="xl:col-span-8 flex flex-col gap-4">
            {/* Chat Card */}
            <section
              aria-label="MEDVEX AI Chat"
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest flex flex-col shadow-xs overflow-hidden"
            >
              {/* Chat Header */}
              <div className="px-4 py-3 border-b border-light-outline-variant flex items-start sm:items-center justify-between gap-2 bg-light-surface-container-low">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <Sparkles
                    className="w-5 h-5 text-light-primary shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <h2 className="font-title text-[15px] font-semibold text-light-on-surface">
                      MEDVEX AI Assistant
                    </h2>
                    <div className="text-[12px] text-light-on-surface-variant truncate">
                      {activeConversation.title}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setClearModalOpen(true)}
                  disabled={activeConversation.messages.length === 0}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container-low transition-colors shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-3.5 h-3.5 text-light-on-surface-variant" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>

              {/* Conversation Messages or Empty State */}
              {activeConversation.messages.length === 0 && !isGenerating ? (
                <div className="p-8 text-center flex flex-col items-center gap-2">
                  <Sparkles
                    className="w-8 h-8 text-light-primary"
                    aria-hidden="true"
                  />
                  <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                    Start a new clinical support conversation
                  </h3>
                  <p className="text-[13px] text-light-on-surface-variant max-w-md">
                    Ask to summarize patient records, structure SOAP notes, or review
                    lab reports. AI outputs remain drafts requiring clinician approval.
                  </p>
                </div>
              ) : (
                <div className="p-4 flex flex-col gap-4">
                  {activeConversation.messages.map((msg, idx) =>
                    msg.role === 'user' ? (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-xl rounded-lg bg-light-primary text-light-on-primary px-4 py-2.5 flex flex-col gap-1">
                          <div className="text-[14px] leading-relaxed">
                            {msg.text}
                          </div>
                          <div className="text-[11px] opacity-80 text-right tabular-nums">
                            {msg.sender} · {msg.timestamp}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div key={msg.id} className="flex justify-start">
                        <div className="w-full max-w-2xl rounded-lg border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded bg-light-warning-container text-light-on-warning-container text-[11px] font-medium">
                              AI-Generated Draft · Not a Confirmed Diagnosis
                            </span>
                            <span className="text-[11px] text-light-on-surface-variant tabular-nums">
                              {msg.timestamp}
                            </span>
                          </div>

                          <div className="text-[14px] text-light-on-surface flex flex-col gap-1.5">
                            {msg.heading && (
                              <div className="text-[13px] font-semibold">
                                {msg.heading}
                              </div>
                            )}
                            {msg.bullets && msg.bullets.length > 0 ? (
                              <ul className="list-disc pl-5 flex flex-col gap-1 text-[13px] leading-relaxed">
                                {msg.bullets.map((bullet, bIdx) => {
                                  const colonIdx = bullet.indexOf(':');
                                  if (colonIdx > 0 && colonIdx < 28) {
                                    const lead = bullet.slice(0, colonIdx + 1);
                                    const rest = bullet.slice(colonIdx + 1);
                                    return (
                                      <li key={`${msg.id}-b-${bIdx}`}>
                                        <strong>{lead}</strong>
                                        {rest}
                                      </li>
                                    );
                                  }
                                  return <li key={`${msg.id}-b-${bIdx}`}>{bullet}</li>;
                                })}
                              </ul>
                            ) : (
                              <p className="text-[13px] leading-relaxed whitespace-pre-line">
                                {msg.text}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                            <span className="text-[12px] text-light-on-surface-variant">
                              Sources:{' '}
                              {msg.sources && msg.sources.length > 0
                                ? msg.sources.join(' · ')
                                : 'Clinical Reference'}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleCopyMessage(msg)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[11px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                              >
                                {copiedMessageId === msg.id ? (
                                  <Check className="w-3 h-3 text-light-success" aria-hidden="true" />
                                ) : (
                                  <Copy className="w-3 h-3 text-light-on-surface-variant" aria-hidden="true" />
                                )}
                                <span>{copiedMessageId === msg.id ? 'Copied' : 'Copy'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={isGenerating}
                                onClick={() => handleRegenerate(idx)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[11px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer disabled:opacity-50"
                              >
                                <RotateCcw className="w-3 h-3 text-light-on-surface-variant" aria-hidden="true" />
                                <span>Regenerate</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              )}

              {/* Loading Indicator */}
              {isGenerating && (
                <div
                  className="px-4 pb-4 flex items-center gap-2.5 text-light-on-surface-variant text-[13px]"
                  aria-busy="true"
                  role="status"
                >
                  <Loader2
                    className="w-4 h-4 text-light-primary animate-spin shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Generating draft response from authorized source records...
                  </span>
                </div>
              )}

              {/* Suggested Prompts + Message Input */}
              <div className="p-4 border-t border-light-outline-variant bg-light-surface-container-lowest flex flex-col gap-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {AI_SUGGESTED_PROMPTS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleSelectPromptTemplate(item.prompt)}
                      className="px-2.5 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-low text-[11px] font-medium text-light-on-surface-variant hover:border-light-primary hover:text-light-primary transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleChatSubmit} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAttachContext((prev) => {
                        const next = !prev;
                        onNotify(
                          next && activePatientContext
                            ? `Attached ${activePatientContext.label} context to prompts.`
                            : 'Patient chart attachment disabled for next prompt.',
                        );
                        return next;
                      });
                    }}
                    aria-label="Toggle attached clinical record context"
                    aria-pressed={attachContext}
                    title={
                      attachContext && activePatientContext
                        ? `Attached: ${activePatientContext.label}`
                        : 'Attach active patient context'
                    }
                    className={`inline-flex items-center justify-center w-9 h-9 rounded border shrink-0 transition-colors cursor-pointer ${
                      attachContext && activePatientContext
                        ? 'border-light-primary bg-light-primary/10 text-light-primary'
                        : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    <Paperclip className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <input
                    ref={chatInputRef}
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask MEDVEX AI Assistant (never auto-prescribes or diagnoses)..."
                    aria-label="Message MEDVEX AI Assistant"
                    className="flex-1 min-w-0 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  />

                  <button
                    type="submit"
                    disabled={isGenerating || !chatInput.trim()}
                    className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container transition-colors shrink-0 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Send</span>
                  </button>
                </form>
              </div>
            </section>

            {/* AI Draft Review System */}
            <section
              aria-label="AI Draft Review System"
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-2.5">
                <div>
                  <h2 className="font-title text-[15px] font-semibold text-light-on-surface">
                    AI Draft Review
                  </h2>
                  <p className="text-[12px] text-light-on-surface-variant">
                    AI drafts require authorized clinician review before entering official
                    records
                  </p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getDraftBadgeClass(
                    activeConversation.draft.status,
                  )}`}
                >
                  {getDraftBadgeLabel(activeConversation.draft.status)}
                </span>
              </div>

              <textarea
                rows={3}
                aria-label="Editable AI draft content"
                value={activeConversation.draft.content}
                onChange={(e) => {
                  const nextContent = e.target.value;
                  updateActiveConversation((conv) => ({
                    ...conv,
                    draft: {
                      ...conv.draft,
                      content: nextContent,
                    },
                  }));
                }}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] text-light-on-surface leading-relaxed focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[12px] text-light-on-surface-variant">
                  {activeConversation.draft.auditText}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDraftAction('reject')}
                    className="px-3 py-1.5 rounded border border-light-outline-variant text-[12px] font-medium text-light-error hover:bg-light-error-container transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Reject Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDraftAction('save')}
                    className="px-3 py-1.5 rounded border border-light-outline-variant text-[12px] font-medium text-light-on-surface hover:bg-light-surface-container-low transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDraftAction('approve')}
                    className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Approve Draft
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT: Patient Context Panel + Source Transparency */}
          <div className="xl:col-span-4 flex flex-col gap-4">
            {/* Patient Context Panel */}
            <aside
              aria-label="Patient context"
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
                <h2 className="font-title text-[15px] font-semibold text-light-on-surface">
                  Patient Context
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-light-success-container text-light-on-success-container text-[11px] font-medium">
                  <UserCheck className="w-3 h-3" aria-hidden="true" />
                  <span>{activePatientContext ? 'Authorized' : 'General Mode'}</span>
                </span>
              </div>

              <div>
                <label
                  htmlFor="ctx-patient-select"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Active Patient Record
                </label>
                <select
                  id="ctx-patient-select"
                  value={selectedPatientId}
                  onChange={(e) => handlePatientContextChange(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] font-medium text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id})
                    </option>
                  ))}
                  <option value="none">No Patient Selected</option>
                </select>
              </div>

              {activePatientContext && (() => {
                const lowerAllergy = activePatientContext.allergies.toLowerCase();
                const isNkda =
                  lowerAllergy.includes('no known drug allergies') ||
                  lowerAllergy.includes('no confirmed drug allergies');
                return (
                  <div className="flex flex-col gap-2 text-[12px]">
                    <div
                      className={`p-2.5 rounded ${
                        isNkda
                          ? 'bg-light-surface-container-low text-light-on-surface'
                          : 'bg-light-error-container/60 text-light-on-error-container'
                      }`}
                    >
                      <strong>Allergies:</strong> {activePatientContext.allergies}
                    </div>
                    <div className="p-2.5 rounded bg-light-surface-container-low">
                      <div className="text-[11px] font-medium text-light-on-surface-variant">
                        Recent Encounters &amp; Labs
                      </div>
                      <div className="mt-0.5 text-light-on-surface">
                        {activePatientContext.recentRecordsSummary}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-1 text-[12px] text-light-on-surface-variant">
                      <span>
                        {activePatientContext.department} · {activePatientContext.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenPatientProfile(activePatientContext.id)}
                        className="text-light-primary font-medium hover:underline cursor-pointer"
                      >
                        Open Profile
                      </button>
                    </div>
                  </div>
                );
              })()}
            </aside>

            {/* Source Transparency & Limitations */}
            <aside
              aria-label="AI source transparency and limitations"
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2.5 shadow-xs"
            >
              <h2 className="font-title text-[15px] font-semibold text-light-on-surface">
                Source Transparency
              </h2>
              <div className="text-[12px] text-light-on-surface-variant flex flex-col gap-1.5 leading-relaxed">
                <div>
                  <strong className="text-light-on-surface">Sources Used:</strong>{' '}
                  {displayedSources.join(', ')}
                </div>
                <div>
                  <strong className="text-light-on-surface">Missing Info:</strong>{' '}
                  {displayedMissingInfo}
                </div>
                <div>
                  <strong className="text-light-on-surface">Limitations:</strong> AI
                  output is an unverified draft. No confidence percentages or autonomous
                  diagnoses are generated.
                </div>
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* Conversation History Modal */}
      {historyModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setHistoryModalOpen(false);
          }}
        >
          <div className="w-full max-w-lg rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-lg flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
              <h3
                id="history-modal-title"
                className="font-title text-[16px] font-semibold text-light-on-surface"
              >
                Conversation History
              </h3>
              <button
                type="button"
                onClick={() => setHistoryModalOpen(false)}
                aria-label="Close conversation history"
                className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
              {conversations.map((thread) => {
                const isSelected = thread.id === activeConversation.id;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => {
                      setActiveConvId(thread.id);
                      setSelectedPatientId(thread.patientId);
                      setHistoryModalOpen(false);
                    }}
                    className={`text-left p-3 rounded-md border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'border-light-primary bg-light-primary/5'
                        : 'border-light-outline-variant bg-light-surface-container-low hover:border-light-primary/60'
                    }`}
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="text-[13px] font-semibold text-light-on-surface truncate">
                        {thread.title}
                      </span>
                      <span className="text-[11px] text-light-on-surface-variant">
                        {thread.updatedAt} · {thread.messages.length} messages
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0 ${getDraftBadgeClass(
                        thread.draft.status,
                      )}`}
                    >
                      {getDraftBadgeLabel(thread.draft.status)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setHistoryModalOpen(false)}
                className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Conversation Confirmation Modal */}
      {clearModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setClearModalOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-lg flex flex-col gap-4">
            <h3
              id="clear-modal-title"
              className="font-title text-[16px] font-semibold text-light-on-surface"
            >
              Clear Conversation?
            </h3>
            <p className="text-[13px] text-light-on-surface-variant leading-relaxed">
              This clears the current chat view. Approved clinical records remain saved
              in the EHR.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setClearModalOpen(false)}
                className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClearChat}
                className="px-4 py-2 rounded bg-light-error text-light-on-error text-[13px] font-medium hover:opacity-90 cursor-pointer"
              >
                Clear Chat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
