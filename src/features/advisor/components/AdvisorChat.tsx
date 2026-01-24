"use client";

import { useChat, type UIMessage } from "@ai-sdk/react";
import { useState, useRef, useEffect, useCallback } from "react";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, MicOff, X, Sparkles, Flame, User, Bot, Volume2, Info, Trash2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { getAvatarUrl } from "@/lib/utils";
import { MoodSelector } from "@/features/profile/components/MoodSelector";
import { createClient } from "@/lib/supabase/client";

type ChatUIMessage = UIMessage & {
    createdAt?: string;
    mediaUrl?: string;
    isLocked?: boolean;
};

const ADVISOR_CHAT_LOCAL_STORAGE_KEY = "advisorChatMessages:v1";

function messageToPlainText(message: UIMessage): string {
    return (
        message.parts?.map((p: any) => (p.type === "text" ? p.text : "")).join("") ||
        (message as any).content ||
        ""
    );
}

function loadLocalMessages(): ChatUIMessage[] {
    if (typeof window === "undefined") return [];
    try {
        const raw = window.localStorage.getItem(ADVISOR_CHAT_LOCAL_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as Array<{ id: string; role: "user" | "assistant"; content: string; createdAt?: string }>;
        if (!Array.isArray(parsed)) return [];
        return parsed
            .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
            .map((m) => ({
                id: m.id,
                role: m.role,
                parts: [{ type: "text", text: m.content }],
                createdAt: m.createdAt,
            } as ChatUIMessage));
    } catch {
        return [];
    }
}

function saveLocalMessages(messages: ChatUIMessage[]) {
    if (typeof window === "undefined") return;
    try {
        const trimmed = messages.slice(-50).map((m) => ({
            id: m.id,
            role: m.role as "user" | "assistant",
            content: messageToPlainText(m),
            createdAt: m.createdAt,
        }));
        window.localStorage.setItem(ADVISOR_CHAT_LOCAL_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
        // ignore
    }
}

const BackgroundShowcase = React.memo(({ gender, isClimax }: { gender?: string; isClimax: boolean }) => {
    const [index, setIndex] = useState(0);

    // Dynamic image selection based on gender
    const images = React.useMemo(() => {
        if (gender === 'female') {
            return Array.from({ length: 12 }, (_, i) => `/images/men/men_${i + 1}.jpg`);
        }
        if (gender === 'male') {
            return Array.from({ length: 13 }, (_, i) => `/images/women/women_${i + 1}.jpg`);
        }
        // Fallback for guests or other genders (original hero images)
        return ['/images/hero_1.jpg', '/images/hero_2.jpg', '/images/hero_3.jpg'];
    }, [gender]);

    useEffect(() => {
        if (images.length === 0) return;

        // Only auto-rotate if climax is triggered
        if (!isClimax) {
            setIndex(0); // Ensure we stay on the first image until climax
            return;
        }

        const interval = setInterval(() => {
            setIndex((prev) => (prev + 1) % images.length);
        }, 8000);
        return () => clearInterval(interval);
    }, [images, isClimax]);

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <AnimatePresence mode="wait">
                <motion.div
                    key={images[index]}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 2, ease: "easeInOut" }}
                    className="absolute inset-0 flex items-center justify-center bg-black/40"
                >
                    {/* Blurred background layer to fill the screen */}
                    <img
                        src={images[index]}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover blur-2xl opacity-20"
                    />

                    {/* Main sharp image layer - fully visible */}
                    <img
                        src={images[index]}
                        alt=""
                        className="relative z-10 h-full w-full object-contain opacity-25"
                    />
                </motion.div>
            </AnimatePresence>
            {/* Dark gradient for text readability */}
            <div className="absolute inset-0 bg-linear-to-b from-black/80 via-transparent to-[#2a0000]/90" />
            <div className="absolute inset-0 bg-black/20" />
        </div>
    );
});

const VoiceVisualizer = React.memo(({ isActive }: { isActive: boolean }) => {
    if (!isActive) return null;

    return (
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none overflow-hidden">
            {/* Ambient Pulse (Breathing) */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-rose-500/5 mix-blend-overlay"
            />

            {/* Radiating Waves */}
            {[...Array(4)].map((_, i) => (
                <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{
                        opacity: [0, 0.4, 0],
                        scale: [0.8, 2.5],
                        borderWidth: ["2px", "0px"]
                    }}
                    transition={{
                        duration: 3,
                        repeat: Infinity,
                        delay: i * 0.6,
                        ease: "easeOut",
                    }}
                    className="absolute w-[200px] h-[200px] sm:w-[300px] sm:h-[300px] rounded-full border border-rose-500/40 bg-rose-500/5 shadow-[0_0_30px_rgba(244,63,94,0.2)]"
                />
            ))}

            {/* Core Energy Orb */}
            <motion.div
                animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0.8, 1, 0.8],
                    boxShadow: [
                        "0 0 20px rgba(244,63,94,0.3)",
                        "0 0 60px rgba(244,63,94,0.6)",
                        "0 0 20px rgba(244,63,94,0.3)"
                    ]
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-linear-to-br from-rose-500/20 to-pink-600/20 backdrop-blur-md border border-white/10 flex items-center justify-center"
            >
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-rose-500/30 blur-xl animate-pulse" />
            </motion.div>
        </div>
    );
});

interface AdvisorChatProps {
    isOpen: boolean;
    onClose: () => void;
    initialMessage?: string;
}

export const AdvisorChat = React.memo(function AdvisorChat({ isOpen, onClose, initialMessage }: AdvisorChatProps) {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
    const [isVoiceMode, setIsVoiceMode] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [voiceStatus, setVoiceStatus] = useState<string>("Ready for dirty talk...");
    const [isAnimating, setIsAnimating] = useState(false);
    const [localInput, setLocalInput] = useState("");
    const [localMessages, setLocalMessages] = useState<ChatUIMessage[]>([]);
    const [isLocalLoading, setIsLocalLoading] = useState(false);
    const [showQuickChoices, setShowQuickChoices] = useState(false);
    const [isConfirmingClear, setIsConfirmingClear] = useState(false);
    const [userProfile, setUserProfile] = useState<{ gender?: string } | null>(null);
    const isMaleUser = userProfile?.gender?.toLowerCase() === 'male';
    const [isClimax, setIsClimax] = useState(false);
    const [isAutoRead, setIsAutoRead] = useState(false);
    const [viewportHeight, setViewportHeight] = useState('100dvh');

    // Dynamic viewport handling for keyboard
    useEffect(() => {
        if (typeof window === 'undefined' || !window.visualViewport) return;

        const handleResize = () => {
            if (window.visualViewport) {
                setViewportHeight(`${window.visualViewport.height}px`);
            }
        };

        window.visualViewport.addEventListener('resize', handleResize);
        handleResize();
        return () => window.visualViewport?.removeEventListener('resize', handleResize);
    }, []);

    // Auto-Read Effect
    useEffect(() => {
        if (!isAutoRead) {
            window.speechSynthesis.cancel();
            return;
        }

        const lastMessage = localMessages[localMessages.length - 1];
        if (lastMessage && lastMessage.role === 'assistant' && !isLocalLoading) {
            // Only speak if it's a new message (we need a way to track this, but for now simple diffing helps)
            // A robust way uses a ref to track the ID of the last spoke message
            const text = messageToPlainText(lastMessage);
            if (text) {
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(text);

                // Try to find a gender-matching voice
                const voices = window.speechSynthesis.getVoices();
                const preferredVoice = isMaleUser
                    ? voices.find(v => v.name.includes('Female') || v.name.includes('Samantha'))
                    : voices.find(v => v.name.includes('Male') || v.name.includes('David'));

                if (preferredVoice) utterance.voice = preferredVoice;
                utterance.rate = 1.0;
                utterance.pitch = isMaleUser ? 1.1 : 0.9; // Slightly higher for female, lower for male

                window.speechSynthesis.speak(utterance);
            }
        }
    }, [localMessages, isAutoRead, isLocalLoading, isMaleUser]);

    // Dynamic AI Identity based on User Gender
    const aiName = React.useMemo(() => {
        const g = userProfile?.gender?.toLowerCase();
        if (g === 'male') return "Sofia";
        if (g === 'female') return "Atlas";
        return "ChatCenter AI";
    }, [userProfile?.gender]);

    // Dynamic Voice based on AI Persona
    const aiVoice = React.useMemo(() => {
        const g = userProfile?.gender?.toLowerCase();
        if (g === 'male') return "coral"; // Sofia (Female voice)
        if (g === 'female') return "ash";   // Atlas (Male voice)
        return "eve"; // Default
    }, [userProfile?.gender]);

    const messages = localMessages;
    const isLoading = isLocalLoading;
    const input = localInput;
    const setInput = setLocalInput;
    const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const text = String(input ?? "").trim();
        if (!text) return;

        console.log("Sending message:", text);

        // Add user message
        const userMessage: ChatUIMessage = {
            id: Date.now().toString(),
            role: "user",
            parts: [{ type: "text", text: text }],
            createdAt: new Date().toISOString(),
        };
        setLocalMessages(prev => [...prev, userMessage]);
        setInput("");
        setIsLocalLoading(true);

        try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            let sessionId: string | null = null;

            if (user) {
                const { data: sid } = await supabase.rpc('get_or_create_advisor_session', {
                    user_uuid: user.id
                });
                sessionId = sid ?? null;

                if (sessionId) {
                    const { error } = await supabase.from('advisor_chat_messages').insert({
                        user_id: user.id,
                        session_id: sessionId,
                        role: 'user',
                        content: text,
                        language_preference: 'english'
                    });
                    if (error) console.error("Error saving user message:", error);
                }
            }

            const { data: { session } } = await supabase.auth.getSession();
            const token = session?.access_token || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

            const response = await fetch("https://ykqzsnegjsvnijlxcadm.supabase.co/functions/v1/advisor-chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
                body: JSON.stringify({
                    messages: [...localMessages, userMessage].map(m => ({
                        role: m.role,
                        content: m.parts?.map((p: any) => p.type === 'text' ? p.text : '').join('') || ''
                    }))
                }),
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            // Handle streaming response
            const reader = response.body?.getReader();
            const decoder = new TextDecoder();
            let assistantText = "";
            const assistantId = (Date.now() + 1).toString();

            // Add empty assistant message
            setLocalMessages(prev => [...prev, {
                id: assistantId,
                role: "assistant",
                parts: [{ type: "text", text: "" }],
                createdAt: new Date().toISOString(),
            } as ChatUIMessage]);

            if (reader) {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    const chunk = decoder.decode(value, { stream: true });
                    const lines = chunk.split('\n');

                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            const data = line.slice(6);
                            if (data === '[DONE]') continue;
                            try {
                                const parsed = JSON.parse(data);
                                const content = parsed.choices?.[0]?.delta?.content || '';
                                if (content) {
                                    assistantText += content;
                                    setLocalMessages(prev => prev.map(m =>
                                        m.id === assistantId
                                            ? { ...m, parts: [{ type: "text", text: assistantText }] }
                                            : m
                                    ));
                                }
                            } catch { }
                        }
                    }
                }

                // Save the final assistant response to the database
                if (user && assistantText) {
                    const finalSessionId = sessionId ?? (await supabase.rpc('get_or_create_advisor_session', { user_uuid: user.id })).data ?? null;
                    if (finalSessionId) {
                        const hasTease = assistantText.includes('[[TEASE]]');
                        const hasClimax = assistantText.includes('[[CLIMAX]]');
                        let cleanedText = assistantText.replace('[[TEASE]]', '').replace('[[CLIMAX]]', '').trim();

                        if (hasClimax && !isClimax) {
                            setIsClimax(true);
                        }

                        // Predefined tease pool
                        const teaseImages = [
                            'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800',
                            'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=800',
                            'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=800',
                            'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=800'
                        ];
                        const randomTease = teaseImages[Math.floor(Math.random() * teaseImages.length)];

                        await supabase.from('advisor_chat_messages').insert({
                            user_id: user.id,
                            session_id: finalSessionId,
                            role: 'assistant',
                            content: cleanedText,
                            language_preference: 'english',
                            media_url: hasTease ? randomTease : null,
                            is_locked: hasTease ? true : false
                        });

                        // Update local message with cleaned text and media
                        if (hasTease) {
                            setLocalMessages(prev => prev.map(m =>
                                m.id === assistantId ? {
                                    ...m,
                                    parts: [{ type: "text", text: cleanedText }],
                                    mediaUrl: randomTease,
                                    isLocked: true
                                } : m
                            ));
                        }
                    }
                }

                // If not authenticated, persist the whole thread locally after assistant finishes
                if (!user) {
                    const hasTease = assistantText.includes('[[TEASE]]');
                    const cleanedText = assistantText.replace('[[TEASE]]', '').trim();
                    const teaseImages = [
                        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800',
                        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=800',
                        'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=800',
                        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=800'
                    ];
                    const randomTease = teaseImages[Math.floor(Math.random() * teaseImages.length)];

                    saveLocalMessages([...localMessages, userMessage, {
                        id: assistantId,
                        role: "assistant",
                        parts: [{ type: "text", text: hasTease ? cleanedText : assistantText }],
                        mediaUrl: hasTease ? randomTease : undefined,
                        isLocked: hasTease ? true : undefined,
                        createdAt: new Date().toISOString(),
                    } as ChatUIMessage]);

                    if (hasTease) {
                        setLocalMessages(prev => prev.map(m =>
                            m.id === assistantId ? {
                                ...m,
                                parts: [{ type: "text", text: cleanedText }],
                                mediaUrl: randomTease,
                                isLocked: true
                            } : m
                        ));
                    }
                }
            }
        } catch (error) {
            console.error("Chat error:", error);
            setLocalMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                parts: [{ type: "text", text: "Sorry, I couldn't process that. Please try again. 😈" }],
                createdAt: new Date().toISOString(),
            } as ChatUIMessage]);
        } finally {
            setIsLocalLoading(false);
        }
    }, [input, setInput, localMessages]);

    useEffect(() => {
        if (!isOpen) return;
        const supabase = createClient();
        supabase.auth.getUser().then(({ data: { user } }) => setIsAuthenticated(!!user));
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        if (isAuthenticated === false) {
            saveLocalMessages(localMessages);
        }
    }, [isOpen, isAuthenticated, localMessages]);

    const sendPrompt = useCallback((prompt: string) => {
        const text = String(prompt ?? "").trim();
        if (!text) return;
        setInput(text);
        handleSubmit({ preventDefault: () => { } } as React.FormEvent<HTMLFormElement>);
    }, [setInput, handleSubmit]);

    const scrollRef = useRef<HTMLDivElement>(null);
    const scrollBottomRef = useRef<HTMLDivElement>(null);
    const [isNearBottom, setIsNearBottom] = useState(true);
    const formRef = useRef<HTMLFormElement>(null);
    const wsRef = useRef<WebSocket | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);

    const handleClearChat = async () => {
        if (!isConfirmingClear) {
            setIsConfirmingClear(true);
            setTimeout(() => setIsConfirmingClear(false), 3000);
            return;
        }

        try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                await supabase.rpc('archive_advisor_session', { user_uuid: user.id });
                setLocalMessages([]);
                setIsConfirmingClear(false);
                window.localStorage.removeItem(ADVISOR_CHAT_LOCAL_STORAGE_KEY);
            }
        } catch (err) {
            console.error("Error clearing chat:", err);
        }
    };

    // Auto-scroll (only when user is already near the bottom)
    useEffect(() => {
        if (!isNearBottom) return;
        scrollBottomRef.current?.scrollIntoView({ block: "end" });
    }, [messages, isNearBottom]);

    // Handle Initial Message and History Fetching
    useEffect(() => {
        const fetchHistory = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                const stored = loadLocalMessages();
                if (stored.length > 0) {
                    setLocalMessages(stored);
                } else if (initialMessage) {
                    sendPrompt(initialMessage);
                }
                return;
            }

            try {
                // 1. Get/Create session
                const { data: sessionId } = await supabase.rpc('get_or_create_advisor_session', {
                    user_uuid: user.id
                });

                if (sessionId) {
                    // 2. Fetch profile for gender/personalization
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('gender')
                        .eq('user_id', user.id)
                        .single();

                    if (profile) {
                        setUserProfile(profile);
                    }

                    // 3. Fetch history
                    const { data: history, error } = await supabase
                        .from('advisor_chat_messages')
                        .select('role, content, created_at, media_url, is_locked')
                        .eq('user_id', user.id)
                        .eq('session_id', sessionId)
                        .order('created_at', { ascending: true });

                    if (history && history.length > 0) {
                        const formattedHistory = history.map((m, idx) => ({
                            id: `history-${idx}`,
                            role: m.role as "user" | "assistant",
                            parts: [{ type: "text", text: m.content }],
                            createdAt: (m as any).created_at ?? undefined,
                            mediaUrl: m.media_url ?? undefined,
                            isLocked: m.is_locked ?? false,
                        } as ChatUIMessage));
                        setLocalMessages(formattedHistory);
                    } else if (initialMessage) {
                        // Only send initial message if there's no history
                        sendPrompt(initialMessage);
                    }
                }
            } catch (err) {
                console.error("Error loading chat history:", err);
            }
        };

        if (isOpen && localMessages.length === 0) {
            fetchHistory();
        }
    }, [isOpen, initialMessage, localMessages.length, sendPrompt]);

    // Voice Interaction Logic (WebSocket)
    const startVoiceMode = async () => {
        try {
            const response = await fetch("https://ykqzsnegjsvnijlxcadm.supabase.co/functions/v1/advisor-voice-config");
            const config = await response.json();

            if (!config.apiKey) throw new Error("API Key missing");

            const ws = new WebSocket(config.url);
            wsRef.current = ws;

            ws.onopen = () => {
                setIsVoiceMode(true);
                setVoiceStatus("Connected. Grok is listening... 😈");

                // Initial setup for OpenAI Realtime compatible API
                ws.send(JSON.stringify({
                    type: "session.update",
                    session: {
                        modalities: ["text", "audio"],
                        instructions: `You are ${aiName}, a ${isMaleUser ? 'female' : 'male'} pleasure companion. You are speaking to a ${isMaleUser ? 'male' : 'female'} user. Tone: Seductive, ${isMaleUser ? 'submissive yet guiding' : 'dominant yet caring'}, and uncensored.`,
                        voice: aiVoice,
                        input_audio_format: "pcm16",
                        output_audio_format: "pcm16",
                    }
                }));
            };

            ws.onmessage = async (event) => {
                const data = JSON.parse(event.data);

                if (data.type === "response.audio.delta") {
                    // Play audio chunk
                    playAudioChunk(data.delta);
                } else if (data.type === "response.audio_transcript.delta") {
                    // Could update UI transcript here
                }
            };

            ws.onclose = () => {
                stopVoiceMode();
            };

        } catch (err) {
            console.error("Voice init failed:", err);
            setVoiceStatus("Connection failed. Try again.");
        }
    };

    const stopVoiceMode = () => {
        wsRef.current?.close();
        wsRef.current = null;
        setIsVoiceMode(false);
        setIsRecording(false);
        setVoiceStatus("Voice mode off.");
    };

    const toggleRecording = async () => {
        if (!isRecording) {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            mediaRecorderRef.current = recorder;

            recorder.ondataavailable = (e) => {
                if (wsRef.current?.readyState === WebSocket.OPEN) {
                    // Convert to base64 and send
                    const reader = new FileReader();
                    reader.readAsDataURL(e.data);
                    reader.onloadend = () => {
                        const base64 = (reader.result as string).split(",")[1];
                        wsRef.current?.send(JSON.stringify({
                            type: "input_audio_buffer.append",
                            audio: base64
                        }));
                    };
                }
            };

            recorder.start(100); // 100ms chunks
            setIsRecording(true);
            setVoiceStatus("Grok is listening... speak your heart out 😈");
        } else {
            mediaRecorderRef.current?.stop();
            setIsRecording(false);
            setVoiceStatus("Thinking...");
            wsRef.current?.send(JSON.stringify({ type: "input_audio_buffer.commit" }));
            wsRef.current?.send(JSON.stringify({ type: "response.create" }));
        }
    };

    const playAudioChunk = (base64Audio: string) => {
        // Basic implementation for playing PCM audio would go here
        // For this prototype, we emphasize the UI state
        console.log("Playing audio delta...");
    };

    const chips = [
        { label: "Introduce Yourself 👋", prompt: "Who are you? Introduce yourself to me." },
        { label: "Sex Tip 🔥", prompt: "Give me a wild sex tip for tonight 😈" },
        { label: "Icebreaker 💋", prompt: "Suggest a spicy conversation starter for a curvy girl." },
        { label: "Position 😈", prompt: "Show me a new pleasure position to try." },
        { label: "Dirty Talk 💦", prompt: "Teach me how to talk dirty like a pro." },
    ];

    // Dynamic choices that appear after assistant responses
    const getDynamicChoices = (messageIndex: number) => {
        const baseChoices = [
            { label: "Tell me more 😏", prompt: "Tell me more about that in detail" },
            { label: "Make it spicier 🔥", prompt: "Make that even more intense and explicit" },
            { label: "Real example 💦", prompt: "Give me a real-life example of how to use this" },
            { label: "My turn to share 😈", prompt: "I'd like to share something personal about this topic" },
        ];

        // Rotate choices based on message index for variety
        const rotated = [...baseChoices.slice(messageIndex % 4), ...baseChoices.slice(0, messageIndex % 4)];
        return rotated.slice(0, 2); // Show 2 choices
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 100 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 100 }}
                className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            >
                <div
                    className="bg-theme-card w-screen max-w-none rounded-none border-0 shadow-2xl overflow-hidden flex flex-col relative"
                    style={{ height: viewportHeight }}
                >
                    {/* Background Showcase as the bottom layer */}
                    <BackgroundShowcase gender={userProfile?.gender} isClimax={isClimax} />
                    <VoiceVisualizer isActive={isVoiceMode} />

                    {/* Header */}
                    <header className="relative z-20 p-4 sm:p-6 pt-[calc(env(safe-area-inset-top)+1rem)] border-b border-theme-subtle flex items-center justify-between bg-black/50 backdrop-blur-xl">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-linear-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg shadow-rose-500/40 border border-white/20">
                                <Bot className="text-white w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="font-black text-theme tracking-tight flex items-center gap-2 uppercase">
                                    {aiName} {isMaleUser ? "💋" : "🔥"} <Flame className="w-4 h-4 text-rose-500" />
                                </h2>
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                    <p className="text-[10px] text-theme-muted uppercase font-bold tracking-widest opacity-70">
                                        Online & Interactive
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleClearChat}
                                className={cn(
                                    "p-2 rounded-full transition-all duration-300 flex items-center gap-2 overflow-hidden",
                                    isConfirmingClear
                                        ? "bg-rose-500 text-white px-4"
                                        : "hover:bg-theme-secondary text-theme-muted hover:text-rose-500"
                                )}
                                title="Clear Conversation"
                            >
                                <AnimatePresence mode="wait">
                                    {isConfirmingClear ? (
                                        <motion.div
                                            key="confirm"
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            className="flex items-center gap-2"
                                        >
                                            <span className="text-[10px] font-black uppercase tracking-tighter">Clear?</span>
                                            <CheckCircle2 className="w-4 h-4" />
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="trash"
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.8 }}
                                        >
                                            <Trash2 className="w-5 h-5 px-0.5" />
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </button>
                            <button
                                onClick={() => setIsAutoRead(!isAutoRead)}
                                className={cn(
                                    "p-2 rounded-full transition-all duration-300",
                                    isAutoRead ? "bg-theme-secondary text-rose-500" : "text-theme-muted hover:text-theme"
                                )}
                                title={isAutoRead ? "Mute Auto-Read" : "Enable Auto-Read"}
                            >
                                <Volume2 className={cn("w-5 h-5", isAutoRead && "fill-current")} />
                            </button>
                            <MoodSelector variant="compact" />
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-theme-secondary rounded-full transition-colors text-theme-muted"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                    </header>

                    {/* Messages Area */}
                    <div
                        ref={scrollRef}
                        onScroll={() => {
                            const el = scrollRef.current;
                            if (!el) return;
                            const distanceToBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
                            setIsNearBottom(distanceToBottom < 120);
                        }}
                        className="flex-1 overflow-y-auto p-4 sm:p-6 no-scrollbar relative z-10"
                    >

                        {/* Content */}
                        <div className="relative z-10 space-y-3">
                            {messages.length === 0 && (
                                <div className="flex flex-col items-center justify-center h-full text-center space-y-5 p-4">
                                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-theme-secondary flex items-center justify-center border border-theme-subtle animate-bounce">
                                        <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-rose-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg sm:text-xl font-bold text-theme mb-2">I'm {aiName}, your Companion 😈</h3>
                                        <p className="text-xs sm:text-sm text-theme-muted max-w-xs">
                                            Uncensored tips, dirty talk, and dating magic. What's on your mind?
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 sm:gap-3 w-full max-w-sm">
                                        {chips.map((chip) => (
                                            <button
                                                key={chip.label}
                                                onClick={() => sendPrompt(chip.prompt)}
                                                className="px-3 py-2 sm:py-3 text-[11px] sm:text-xs font-bold rounded-2xl bg-theme-secondary border border-theme-subtle text-theme hover:border-rose-500 hover:text-rose-500 transition-all active:scale-95"
                                            >
                                                {chip.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {messages.map((m: ChatUIMessage, index: number) => {
                                const prev = index > 0 ? messages[index - 1] : undefined;
                                const next = index < messages.length - 1 ? messages[index + 1] : undefined;

                                const isUser = m.role === "user";
                                const groupStart = !prev || prev.role !== m.role;
                                const groupEnd = !next || next.role !== m.role;

                                const createdAt = m.createdAt;
                                const currentDay = createdAt ? new Date(createdAt).toDateString() : null;
                                const prevDay = prev?.createdAt ? new Date(prev.createdAt).toDateString() : null;
                                const showDaySeparator = !!currentDay && currentDay !== prevDay;

                                const timeLabel = createdAt
                                    ? new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date(createdAt))
                                    : null;

                                const bubbleClasses = cn(
                                    "max-w-[78%] px-4 py-3 rounded-3xl text-sm leading-relaxed shadow-sm transition-all whitespace-pre-wrap",
                                    isUser
                                        ? "bg-rose-500 text-white ml-auto"
                                        : "bg-theme-card text-theme border border-theme-subtle mr-auto",
                                    // Grouped bubble corners
                                    isUser
                                        ? cn(
                                            groupStart ? "rounded-tr-none" : "rounded-tr-3xl",
                                            groupEnd ? "rounded-br-none" : "rounded-br-3xl"
                                        )
                                        : cn(
                                            groupStart ? "rounded-tl-none" : "rounded-tl-3xl",
                                            groupEnd ? "rounded-bl-none" : "rounded-bl-3xl"
                                        )
                                );

                                const showAvatar = groupEnd;

                                return (
                                    <React.Fragment key={m.id}>
                                        {showDaySeparator && (
                                            <div className="flex justify-center py-2">
                                                <div className="px-3 py-1 rounded-full bg-black/40 border border-white/10 text-[10px] font-semibold tracking-wide text-white/70">
                                                    {new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date(createdAt!))}
                                                </div>
                                            </div>
                                        )}
                                        <div
                                            className={cn(
                                                "flex items-end gap-3 animate-in fade-in slide-in-from-bottom-4 transition-all duration-300",
                                                isUser ? "flex-row-reverse" : "flex-row",
                                                groupStart ? "mt-3" : "mt-1"
                                            )}
                                        >
                                            <div className={cn("w-8 shrink-0", showAvatar ? "opacity-100" : "opacity-0")}>
                                                <div className={cn(
                                                    "w-8 h-8 rounded-full flex items-center justify-center shadow-sm",
                                                    isUser ? "bg-theme-secondary border border-theme-subtle" : "bg-linear-to-br from-rose-500 to-pink-600 text-white"
                                                )}>
                                                    {isUser ? <User className="w-4 h-4 text-theme" /> : <Bot className="w-4 h-4" />}
                                                </div>
                                            </div>
                                            <div className="flex flex-col">
                                                <div className={bubbleClasses}>
                                                    {m.parts?.map((part) => part.type === 'text' ? part.text : '').join('') || (m as any).content}

                                                    {/* Tease Media Integration */}
                                                    {m.mediaUrl && (
                                                        <div className="mt-3 relative rounded-2xl overflow-hidden border border-white/10 shadow-lg group/media">
                                                            <div className={cn(
                                                                "aspect-[3/4] w-full bg-theme-secondary relative transition-all duration-700",
                                                                m.isLocked ? "blur-xl scale-110" : "blur-0 scale-100"
                                                            )}>
                                                                <img
                                                                    src={m.mediaUrl}
                                                                    alt="Tease"
                                                                    className="w-full h-full object-cover"
                                                                    loading="lazy"
                                                                />
                                                            </div>

                                                            {m.isLocked && (
                                                                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]">
                                                                    <motion.div
                                                                        initial={{ opacity: 0, scale: 0.9 }}
                                                                        animate={{ opacity: 1, scale: 1 }}
                                                                        className="w-12 h-12 rounded-full bg-rose-500/20 flex items-center justify-center mb-3 border border-rose-500/40"
                                                                    >
                                                                        <Sparkles className="w-6 h-6 text-rose-500 animate-pulse" />
                                                                    </motion.div>
                                                                    <p className="text-[10px] font-black uppercase tracking-widest text-white mb-3 text-center shadow-sm">
                                                                        Locked Content 😈
                                                                    </p>
                                                                    <button
                                                                        onClick={() => {
                                                                            // Mock flow for now - redirect to Fan Club or login flow
                                                                            window.dispatchEvent(new CustomEvent('open-onboarding', { detail: { step: 1 } }));
                                                                        }}
                                                                        className="px-4 py-2 rounded-full bg-rose-500 text-white text-[10px] font-black uppercase tracking-tighter hover:bg-rose-600 transition-all active:scale-95 shadow-lg shadow-rose-500/40 whitespace-nowrap"
                                                                    >
                                                                        Unlock Content 💋
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                                {groupEnd && timeLabel && (
                                                    <div className={cn(
                                                        "mt-1 text-[10px] font-semibold tracking-wide opacity-60",
                                                        isUser ? "text-right text-white/80" : "text-left text-theme-muted"
                                                    )}>
                                                        {timeLabel}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        {/* Dynamic choices after assistant messages */}
                                        {m.role === "assistant" && !isLoading && index === messages.length - 1 && (
                                            <div className="flex justify-start ml-12 mb-4">
                                                <div className="flex gap-2">
                                                    {getDynamicChoices(index).map((choice) => (
                                                        <button
                                                            key={choice.label}
                                                            onClick={() => sendPrompt(choice.prompt)}
                                                            className="px-3 py-2 text-xs font-medium rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 hover:border-rose-500/40 transition-all active:scale-95"
                                                        >
                                                            {choice.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </React.Fragment>
                                );
                            })}

                            {isLoading && (
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-linear-to-br from-rose-500 to-pink-600 text-white flex items-center justify-center animate-pulse">
                                        <Bot className="w-4 h-4" />
                                    </div>
                                    <div className="bg-theme-card border border-theme-subtle p-3 rounded-2xl rounded-bl-none flex gap-1 items-center">
                                        <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                                        <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                                        <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce" />
                                    </div>
                                </div>
                            )}

                            <div ref={scrollBottomRef} />
                        </div>
                    </div>

                    {/* Voice Mode Overlay */}
                    <AnimatePresence>
                        {isVoiceMode && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="absolute inset-0 z-40 bg-black/30 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center space-y-12"
                            >
                                <button
                                    onClick={stopVoiceMode}
                                    className="absolute top-6 right-6 p-2 text-theme-muted hover:text-theme"
                                >
                                    <X className="w-8 h-8" />
                                </button>

                                <div className="space-y-4">
                                    <h2 className="text-2xl font-black text-theme tracking-tight">VOICE MODE 😈</h2>
                                    <p className="text-sm text-theme-muted uppercase font-bold tracking-[0.2em]">{voiceStatus}</p>
                                </div>

                                <div className="relative flex items-center justify-center">
                                    {/* Waveform Animation - Removed in favor of VoiceVisualizer */}
                                    <div className="absolute inset-0 flex items-center justify-center gap-1 pointer-events-none" />

                                    <button
                                        onClick={toggleRecording}
                                        className={cn(
                                            "w-32 h-32 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 relative z-10 border-4",
                                            isRecording
                                                ? "bg-rose-500 border-white/20 scale-110 shadow-rose-500/50"
                                                : "bg-theme border-theme-subtle hover:scale-105"
                                        )}
                                    >
                                        {isRecording ? <MicOff className="w-12 h-12 text-white" /> : <Mic className="w-12 h-12 text-rose-500" />}
                                    </button>
                                </div>

                                <div className="p-4 bg-theme-secondary rounded-2xl border border-theme-subtle text-theme text-xs max-w-xs leading-relaxed opacity-70">
                                    <Info className="w-4 h-4 inline-block mr-2 text-rose-500" />
                                    Grok is currently in "Eve" mode (Warm & Seductive). Speak clearly for the best experience.
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Input Area */}
                    <div className="relative z-30 px-4 pb-safe pt-2 bg-transparent">
                        <div className="bg-theme-card/80 backdrop-blur-xl border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden p-2">
                            <form
                                ref={formRef}
                                onSubmit={handleSubmit}
                                className="flex items-center gap-2 relative"
                            >
                                <button
                                    type="button"
                                    onClick={startVoiceMode}
                                    className="w-14 h-14 rounded-full bg-white/5 border border-white/5 text-rose-500 hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center active:scale-90"
                                    title="Voice mode"
                                >
                                    <Mic className="w-6 h-6" />
                                </button>

                                <div className="flex-1 relative">
                                    <input
                                        id="advisor-input"
                                        name="advisor-query"
                                        type="search"
                                        value={input ?? ""}
                                        onChange={(e) => setInput(e.target.value)}
                                        placeholder="Ask me anything... 😈"
                                        autoComplete="one-time-code"
                                        autoCorrect="off"
                                        autoCapitalize="none"
                                        spellCheck="false"
                                        className="w-full bg-white/5 border border-white/5 rounded-full py-4 px-6 text-base text-white placeholder:text-white/40 focus:outline-none focus:border-rose-500/50 transition-all shadow-inner"
                                        style={{ color: 'white' }}
                                    />
                                </div>

                                <button
                                    type="button"
                                    disabled={!String(input ?? "").trim() || isLoading}
                                    onClick={() => handleSubmit({ preventDefault: () => { } } as React.FormEvent<HTMLFormElement>)}
                                    className="w-14 h-14 rounded-full bg-rose-500 text-white disabled:opacity-30 disabled:grayscale transition-all hover:bg-rose-600 shadow-lg flex items-center justify-center active:scale-90"
                                >
                                    <Send className="w-6 h-6" />
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
});
