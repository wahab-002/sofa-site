"use client";

import {
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/Icon";
import {
  buildSofiaWhatsAppLink,
  extractLead,
  shouldShowWhatsAppCta,
  stripMarkers,
} from "@/lib/sofiaChat";

type Role = "user" | "assistant";

type UiMessage = {
  id: string;
  role: Role;
  content: string;
  showHandoff?: boolean;
  /** Prefers model-built wa.me URL when present */
  whatsappHref?: string;
};

const WELCOME =
  "Hi! I'm Sofia, The Sofa Hub assistant. I can help with sofas, prices we know, delivery and returns — or pass you to the team on WhatsApp.";

const SUGGESTIONS = [
  "Which sofa suits a small room?",
  "How does delivery work?",
  "Can I return a sofa?",
] as const;

const MAX_CHARS = 500;
const STORAGE_KEY = "sofahub-sofia-chat-v1";

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Customer clearly does not want WhatsApp / the green button */
function declinedWhatsApp(text: string): boolean {
  const t = text.toLowerCase();
  return /(?:no|don'?t|stop|not|never).{0,40}whatsapp|talk to me|green button|keep (talking|chatting)|just talk|fuck.{0,40}(whatsapp|team|green|button)|don'?t want.{0,30}(team|whatsapp)/i.test(
    t
  );
}

/** Customer clearly asks to use WhatsApp / the team */
function requestedWhatsApp(text: string): boolean {
  if (declinedWhatsApp(text)) return false;
  const t = text.toLowerCase();
  return /(?:pass|send|connect|hand|continue).{0,40}(whatsapp|team)|on whatsapp|whatsapp (me|please|now)|talk to (a |the )?person|speak to (a |the )?human/i.test(
    t
  );
}

function loadStoredChat(): {
  messages: UiMessage[];
  whatsappOptOut: boolean;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      messages?: UiMessage[];
      whatsappOptOut?: boolean;
    };
    if (!Array.isArray(parsed.messages) || parsed.messages.length === 0) {
      return null;
    }
    return {
      messages: parsed.messages,
      whatsappOptOut: Boolean(parsed.whatsappOptOut),
    };
  } catch {
    return null;
  }
}

export default function SofiaChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const onOpenChange = setOpen;
  // Product pages hide the floating WhatsApp button and show a sticky order bar below lg.
  const isProductPage = pathname?.startsWith("/products/") ?? false;
  const launcherPosition = isProductPage
    ? "bottom-40 right-4 md:bottom-[10.25rem] lg:bottom-[6.25rem] lg:right-8"
    : "bottom-[5.25rem] right-5 md:bottom-[6.25rem] md:right-8";
  const titleId = useId();
  const inputId = useId();
  const [messages, setMessages] = useState<UiMessage[]>([
    { id: "welcome", role: "assistant", content: WELCOME },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [whatsappOptOut, setWhatsappOptOut] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const whatsappOptOutRef = useRef(false);

  /** Keep the mobile keyboard up (WhatsApp-style) after send / re-renders */
  function keepComposerFocus() {
    const el = inputRef.current;
    if (!el) return;
    // preventScroll avoids jump that can dismiss the keyboard on some browsers
    el.focus({ preventScroll: true });
  }

  // Restore chat for this browser tab (survives closing the panel / browsing the page)
  useEffect(() => {
    const stored = loadStoredChat();
    if (stored) {
      setMessages(stored.messages);
      setWhatsappOptOut(stored.whatsappOptOut);
      whatsappOptOutRef.current = stored.whatsappOptOut;
      setShowSuggestions(stored.messages.length <= 1);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    whatsappOptOutRef.current = whatsappOptOut;
  }, [whatsappOptOut]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ messages, whatsappOptOut })
      );
    } catch {
      /* ignore quota */
    }
  }, [messages, whatsappOptOut, hydrated]);

  // Scroll to latest message
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, streaming, open]);

  // Focus input on desktop open only — mobile autofocus + keyboard fights the layout
  useEffect(() => {
    if (!open) return;
    if (typeof window !== "undefined" && window.matchMedia("(min-width: 640px)").matches) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 50);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  // Pin the chat sheet exactly to the visual viewport (flush above the keyboard)
  useEffect(() => {
    if (!open) return;

    document.documentElement.classList.add("chat-open");
    document.body.classList.add("chat-open");

    const panel = panelRef.current;
    const vv = window.visualViewport;

    function syncViewport() {
      if (!panel) return;
      const isMobile = window.matchMedia("(max-width: 639px)").matches;
      if (!isMobile || !vv) {
        panel.style.height = "";
        panel.style.top = "";
        panel.style.left = "";
        panel.style.right = "";
        panel.style.width = "";
        panel.style.bottom = "";
        setKeyboardOpen(false);
        return;
      }

      // Match the visible area exactly — removes the gap that shows browser chrome
      panel.style.top = `${vv.offsetTop}px`;
      panel.style.left = "0";
      panel.style.right = "0";
      panel.style.width = "100%";
      panel.style.height = `${vv.height}px`;
      panel.style.bottom = "auto";

      const openKeyboard = window.innerHeight - vv.height > 80;
      setKeyboardOpen(openKeyboard);
    }

    syncViewport();
    vv?.addEventListener("resize", syncViewport);
    vv?.addEventListener("scroll", syncViewport);
    window.addEventListener("resize", syncViewport);

    return () => {
      document.documentElement.classList.remove("chat-open");
      document.body.classList.remove("chat-open");
      vv?.removeEventListener("resize", syncViewport);
      vv?.removeEventListener("scroll", syncViewport);
      window.removeEventListener("resize", syncViewport);
      if (panel) {
        panel.style.height = "";
        panel.style.top = "";
        panel.style.left = "";
        panel.style.right = "";
        panel.style.width = "";
        panel.style.bottom = "";
      }
      setKeyboardOpen(false);
    };
  }, [open]);

  // Escape closes the panel
  useEffect(() => {
    if (!open) return;
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") onOpenChange(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  async function submitLead(lead: ReturnType<typeof extractLead>) {
    if (!lead?.name || !lead?.phone) return;
    try {
      await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timestamp: new Date().toISOString(),
          name: lead.name,
          phone: lead.phone,
          postcode: lead.postcode || "",
          interested_product: lead.interested_product || "",
          configuration: lead.configuration || "",
          colour: lead.colour || "",
          budget: lead.budget || "",
          notes: lead.notes || "",
        }),
      });
    } catch (err) {
      console.warn("[sofia] lead submit failed", err);
    }
  }

  async function sendMessage(rawText: string) {
    const text = rawText.trim();
    if (!text || streaming) return;
    if (text.length > MAX_CHARS) {
      setError(`Please keep messages to ${MAX_CHARS} characters or fewer.`);
      return;
    }

    setError(null);
    setShowSuggestions(false);

    if (declinedWhatsApp(text)) {
      setWhatsappOptOut(true);
      whatsappOptOutRef.current = true;
    } else if (requestedWhatsApp(text)) {
      setWhatsappOptOut(false);
      whatsappOptOutRef.current = false;
    }

    const userMsg: UiMessage = { id: newId(), role: "user", content: text };

    // Send recent conversation (welcome + history); API also caps at last 10
    const apiMessages = [...messages, userMsg]
      .filter((m) => m.content.trim().length > 0)
      .slice(-10)
      .map((m) => ({ role: m.role as Role, content: m.content }));

    const assistantId = newId();
    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantId, role: "assistant", content: "" },
    ]);
    setInput("");
    setStreaming(true);
    // Keep keyboard open while the reply streams (do not blur / disable the field)
    keepComposerFocus();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: apiMessages,
          // Helps the model respect "no WhatsApp" even if it forgets the history nuance
          whatsappOptOut: whatsappOptOutRef.current,
        }),
      });

      if (!res.ok) {
        let errMsg =
          "Sorry, something went wrong. Please try again, or continue with the team on WhatsApp.\n[[HANDOFF]]";
        try {
          const data = await res.json();
          if (data?.error) errMsg = data.error;
        } catch {
          /* ignore */
        }
        const showWa =
          shouldShowWhatsAppCta(errMsg) && !whatsappOptOutRef.current;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: stripMarkers(errMsg),
                  showHandoff: showWa,
                  whatsappHref: showWa ? buildSofiaWhatsAppLink() : undefined,
                }
              : m
          )
        );
        setStreaming(false);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        const fallback =
          "Sorry, I couldn't stream a reply. Please continue with the team on WhatsApp.\n[[HANDOFF]]";
        const showWa = !whatsappOptOutRef.current;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: stripMarkers(fallback),
                  showHandoff: showWa,
                  whatsappHref: showWa ? buildSofiaWhatsAppLink() : undefined,
                }
              : m
          )
        );
        setStreaming(false);
        return;
      }

      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        const display = stripMarkers(full);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: display } : m
          )
        );
      }

      // Finalise markers — never show WhatsApp CTA after the user opted out
      const lead = extractLead(full);
      if (lead) void submitLead(lead);
      const handoff =
        shouldShowWhatsAppCta(full) && !whatsappOptOutRef.current;
      const whatsappHref = buildSofiaWhatsAppLink(full, stripMarkers(full));
      const finalText = stripMarkers(full) || "…";

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: finalText,
                showHandoff: handoff,
                whatsappHref: handoff ? whatsappHref : undefined,
              }
            : m
        )
      );
    } catch {
      const fallback =
        "Sorry, the connection dropped. Please try again, or continue with the team on WhatsApp.\n[[HANDOFF]]";
      const showWa = !whatsappOptOutRef.current;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: stripMarkers(fallback),
                showHandoff: showWa,
                whatsappHref: showWa ? buildSofiaWhatsAppLink() : undefined,
              }
            : m
        )
      );
    } finally {
      setStreaming(false);
      keepComposerFocus();
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(input);
    keepComposerFocus();
  }

  /** Enter sends; Shift+Enter inserts a new line */
  function onComposerKeyDown(e: ReactKeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!streaming && input.trim()) {
        void sendMessage(input);
      }
    }
  }

  return (
    <>
      {/* Floating launcher */}
      {!open && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          className={`group fixed z-40 flex h-14 items-center rounded-full bg-coral text-white shadow-[0_10px_30px_-8px_rgba(255,89,79,0.65),0_4px_12px_-2px_rgba(21,29,50,0.18)] ring-1 ring-inset ring-white/25 transition-[background-color,box-shadow] duration-300 hover:bg-coral-deep hover:shadow-[0_14px_36px_-8px_rgba(255,89,79,0.8),0_6px_16px_-2px_rgba(21,29,50,0.22)] focus:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 ${launcherPosition}`}
          aria-label="Open chat with Sofia"
        >
          <span aria-hidden="true" className="hidden max-w-0 overflow-hidden transition-[max-width] duration-300 ease-out group-hover:max-w-[200px] motion-reduce:transition-none md:block">
            <span className="block whitespace-nowrap pl-5 font-body text-sm font-semibold">Chat with Sofia</span>
          </span>
          <span className="relative flex h-14 w-14 shrink-0 items-center justify-center" aria-hidden="true">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-7 w-7"
            >
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
              <path d="M8 9h8M8 12.5h5" />
            </svg>
            <span className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full border-2 border-coral bg-white transition-colors duration-300 group-hover:border-coral-deep" />
          </span>
        </button>
      )}

      {open && (
        <div
          ref={panelRef}
          className="sofia-panel sofia-panel-enter fixed inset-x-0 top-0 z-[70] flex flex-col overflow-hidden bg-porcelain font-body sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(640px,calc(100dvh-3rem))] sm:w-[min(400px,calc(100vw-3rem))] sm:rounded-md sm:border sm:border-stone sm:shadow-lift"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b-2 border-coral bg-navy px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 font-display text-lg font-semibold text-white ring-1 ring-coral/70" aria-hidden="true">
                S
              </span>
              <div>
              <h2 id={titleId} className="font-display text-xl font-semibold leading-tight">
                Sofia
              </h2>
              <p className="text-xs text-white/70">
                The Sofa Hub assistant
              </p>
              </div>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-sm p-1.5 text-white/80 transition hover:bg-white/10 hover:text-coral focus:outline-none focus-visible:ring-2 focus-visible:ring-coral"
              aria-label="Close chat"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-4"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-md px-3.5 py-2 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "rounded-br-sm bg-navy text-white"
                      : "rounded-bl-sm bg-white text-graphite shadow-soft ring-1 ring-stone"
                  }`}
                >
                  {m.content ||
                    (streaming && m.role === "assistant" ? (
                      <span className="inline-flex gap-1 py-1" aria-label="Assistant is typing">
                        <span className="sofia-typing-dot h-1.5 w-1.5 rounded-full bg-coral" />
                        <span className="sofia-typing-dot h-1.5 w-1.5 rounded-full bg-coral" />
                        <span className="sofia-typing-dot h-1.5 w-1.5 rounded-full bg-coral" />
                      </span>
                    ) : null)}
                  {m.showHandoff && (
                    <a
                      href={m.whatsappHref || buildSofiaWhatsAppLink(undefined, m.content)}
                      target="_blank"
                      rel="nofollow noopener noreferrer"
                      className="mt-2 flex w-full items-center justify-center gap-2 rounded-sm bg-whatsapp px-3 py-2 text-sm font-semibold text-white transition hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      Continue on WhatsApp
                    </a>
                  )}
                </div>
              </div>
            ))}

            {showSuggestions && messages.length <= 1 && !streaming && (
              <div className="flex flex-col gap-2 pt-1" role="group" aria-label="Suggested questions">
                {SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="rounded-sm border border-stone bg-white px-3 py-2 text-left text-sm text-graphite transition hover:border-coral hover:text-coral focus:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          {error && (
            <p className="px-4 pb-1 text-xs text-coral-deep" role="alert">
              {error}
            </p>
          )}

          {/* Composer — flush to keyboard; keep focus after send like WhatsApp */}
          <form
            onSubmit={onSubmit}
            className="sofia-composer shrink-0 border-t border-stone bg-white px-3 pt-2"
            data-keyboard={keyboardOpen ? "open" : "closed"}
          >
            <label htmlFor={inputId} className="sr-only">
              Type your message
            </label>
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                id={inputId}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onComposerKeyDown}
                onFocus={() => {
                  window.setTimeout(() => {
                    listRef.current?.scrollTo({
                      top: listRef.current.scrollHeight,
                    });
                  }, 50);
                }}
                maxLength={MAX_CHARS}
                placeholder="Ask about sofas, delivery…"
                autoComplete="off"
                enterKeyHint="send"
                // text-base (16px) prevents iOS zoom-on-focus
                className="max-h-28 min-h-[44px] min-w-0 flex-1 resize-none rounded-sm border border-stone bg-porcelain px-3 py-2.5 text-base leading-snug text-graphite placeholder:text-graphite/45 focus:border-coral focus:outline-none focus:ring-1 focus:ring-coral"
              />
              <button
                type="submit"
                disabled={streaming || !input.trim()}
                // Keeps focus on the textarea so the mobile keyboard stays open
                onMouseDown={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  if (e.pointerType !== "mouse") e.preventDefault();
                }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-coral text-white transition hover:bg-coral-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Send message"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="translate-x-px"
                >
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
