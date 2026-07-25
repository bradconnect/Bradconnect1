'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { ArrowLeft, Send, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/supabase';

export type ChatMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

/**
 * Get or create a conversation between the current user and the other party,
 * scoped to a specific buyer_request (and optionally a seller_response).
 * Returns the conversation id, or null on error.
 */
export async function getOrCreateConversation(params: {
  buyerId: string;
  sellerId: string;
  requestId: string;
  responseId?: string;
}): Promise<string | null> {
  const { buyerId, sellerId, requestId, responseId } = params;

  // Try to find an existing conversation
  const { data: existing } = await supabase
    .from('conversations')
    .select('id')
    .eq('buyer_id', buyerId)
    .eq('seller_id', sellerId)
    .eq('request_id', requestId)
    .maybeSingle();

  if (existing) return existing.id;

  // Create a new one
  const { data: created, error } = await supabase
    .from('conversations')
    .insert({
      buyer_id: buyerId,
      seller_id: sellerId,
      request_id: requestId,
      response_id: responseId ?? null,
    })
    .select('id')
    .maybeSingle();

  if (error || !created) return null;
  return created.id;
}

/**
 * Full chat panel — fetches messages and subscribes to realtime inserts.
 * Used by both buyer and seller. Pass the current user's id so we know
 * which messages are "mine" vs "theirs".
 */
export function ChatPanel({
  conversationId,
  currentUserId,
  otherPersonName,
  contextLabel,
  onBack,
  locked,
}: {
  conversationId: string;
  currentUserId: string;
  otherPersonName: string;
  contextLabel?: string;
  onBack: () => void;
  locked?: boolean;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load initial messages
  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { data, error } = await supabase
        .from('messages')
        .select('id, conversation_id, sender_id, body, created_at')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (!cancelled) {
        if (error) {
          setErrorMsg('Erreur lors du chargement des messages.');
        } else {
          setMessages((data ?? []) as ChatMessage[]);
        }
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMsg = payload.new as ChatMessage;
          setMessages((prev) =>
            prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  // Polling fallback — refetch messages every 3 seconds in case
  // realtime delivery fails (RLS on realtime can be unreliable).
  useEffect(() => {
    let active = true;

    const poll = async () => {
      const { data } = await supabase
        .from('messages')
        .select('id, conversation_id, sender_id, body, created_at')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (active && data) {
        setMessages((prev) => {
          const existingIds = new Set(prev.map((m) => m.id));
          const newOnes = (data as ChatMessage[]).filter((m) => !existingIds.has(m.id));
          return newOnes.length > 0 ? [...prev, ...newOnes] : prev;
        });
      }
    };

    const interval = setInterval(poll, 3000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [conversationId]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(async () => {
    const text = draft.trim();
    if (!text || sending) return;

    setSending(true);
    setErrorMsg('');

    const { data: inserted, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: currentUserId,
        body: text,
      })
      .select('id, conversation_id, sender_id, body, created_at')
      .maybeSingle();

    if (error || !inserted) {
      setErrorMsg("Erreur lors de l'envoi du message.");
    } else {
      // Optimistic update — show the sent message immediately
      setMessages((prev) =>
        prev.some((m) => m.id === inserted.id) ? prev : [...prev, inserted as ChatMessage]
      );
      setDraft('');
    }
    setSending(false);
  }, [draft, sending, conversationId, currentUserId]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm text-slate-400">Chargement des messages…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <button
          onClick={onBack}
          className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex flex-col">
          <span className="font-semibold text-slate-900">{otherPersonName}</span>
          {contextLabel && (
            <span className="text-xs text-slate-400">{contextLabel}</span>
          )}
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-4 py-6"
      >
        {messages.length === 0 && !errorMsg && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm text-slate-400">
              Aucun message pour le moment.
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Envoyez le premier message !
            </p>
          </div>
        )}

        {messages.map((msg) => {
          const isMine = msg.sender_id === currentUserId;
          return (
            <div
              key={msg.id}
              className={`flex animate-slide-up ${isMine ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                  isMine
                    ? 'rounded-br-md bg-blue-600 text-white'
                    : 'rounded-bl-md bg-white text-slate-700 shadow-sm'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{msg.body}</p>
                <span
                  className={`mt-1 block text-[10px] ${
                    isMine ? 'text-blue-200' : 'text-slate-400'
                  }`}
                >
                  {new Date(msg.created_at).toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Error */}
      {errorMsg && (
        <p className="animate-slide-up px-4 py-2 text-center text-xs text-red-500">
          {errorMsg}
        </p>
      )}

      {/* Input */}
      {locked ? (
        <div className="flex items-center justify-center gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-400">
          <Lock className="h-4 w-4" />
          Cette recherche est marquée comme trouvée. Les nouveaux messages sont désactivés.
        </div>
      ) : (
        <div className="flex items-center gap-2 border-t border-slate-200 bg-white px-4 py-3">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Écrivez votre message…"
            disabled={sending}
            className="flex-1"
          />
          <Button
            onClick={handleSend}
            disabled={sending || !draft.trim()}
            size="icon"
            className="h-10 w-10 shrink-0 rounded-full bg-blue-600 hover:bg-blue-700"
          >
            {sending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
