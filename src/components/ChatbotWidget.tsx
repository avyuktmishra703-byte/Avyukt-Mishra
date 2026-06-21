import React, { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  X,
  Send,
  Paperclip,
  Mic,
  Sparkles,
  Bot,
  User,
  Volume2,
  VolumeX,
  RefreshCw,
  Check,
  ChevronRight,
  Headphones,
  UploadCloud,
  FileText,
  Settings,
  Flame,
  Languages
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ChatMessage, SourceDocument } from "../types";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";

// Firebase Integration
import { db, auth } from "../lib/firebase";
import { 
  collection, 
  doc, 
  addDoc, 
  setDoc, 
  getDocs, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp 
} from "firebase/firestore";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid || null,
      email: auth?.currentUser?.email || null,
      emailVerified: auth?.currentUser?.emailVerified || null,
      isAnonymous: auth?.currentUser?.isAnonymous || null,
      tenantId: auth?.currentUser?.tenantId || null,
      providerInfo: auth?.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "voice">("chat");
  const [chatLoading, setChatLoading] = useState(false);
  
  // Database State - Persistent Session ID
  const [sessionId, setSessionId] = useState<string>("");
  
  // Web Speech API - Synthesis (Text-to-Speech) Settings
  const [autoRead, setAutoRead] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>("");
  const [speechRate, setSpeechRate] = useState<number>(1.05);
  const [showSpeechSettings, setShowSpeechSettings] = useState(false);

  // Web Speech API - Recognition (Speech-to-Text) States
  const [voiceState, setVoiceState] = useState<"idle" | "listening" | "processing">("idle");
  const [voiceText, setVoiceText] = useState("Click 'Talk to StudyVerse' to speak");
  const [recError, setRecError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);
  const voiceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // File Upload states
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [tempSources, setTempSources] = useState<SourceDocument[]>([]);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  // Globally register keyboard shortcuts
  useKeyboardShortcuts([
    {
      key: "k",
      ctrlKey: true,
      handler: () => {
        setIsOpen((prev) => !prev);
      }
    },
    {
      key: "Escape",
      handler: () => {
        // If the chatbot is open, close it and cancel all active speaking/syntheses.
        setIsOpen(false);
        stopSpeaking();
        stopVoiceMode();
      }
    }
  ]);

  // Smoothly auto-focus the chatbot text input once it opens
  useEffect(() => {
    if (isOpen && activeTab === "chat") {
      const timer = setTimeout(() => {
        chatInputRef.current?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isOpen, activeTab]);

  // 1. Initialize persistent session & voice synthesis list
  useEffect(() => {
    // Generate/Fetch Session ID
    let storedSessionId = localStorage.getItem("studyverse_chat_session_id");
    if (!storedSessionId) {
      storedSessionId = `session-${Math.random().toString(36).substring(2, 11)}`;
      localStorage.setItem("studyverse_chat_session_id", storedSessionId);
    }
    setSessionId(storedSessionId);

    // Load voices list for Web Speech Synthesis
    if (typeof window !== "undefined" && window.speechSynthesis) {
      const loadVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
        // Default to a premium sounding or english voice if available
        const defaultVoice = availableVoices.find(v => v.lang.includes("en-US") || v.lang.includes("en-GB")) || availableVoices[0];
        if (defaultVoice) {
          setSelectedVoiceName(defaultVoice.name);
        }
      };
      
      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }

    // Clean up speaking on unmount
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // 2. Setup Firestore real-time listener for current session
  useEffect(() => {
    if (!sessionId) return;

    const msgsCollectionPath = `sessions/${sessionId}/messages`;
    const msgsQuery = query(collection(db, msgsCollectionPath), orderBy("timestamp", "asc"));

    const unsubscribe = onSnapshot(msgsQuery, (snapshot) => {
      const loaded: ChatMessage[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        let jsDate = new Date();
        if (data.timestamp?.toDate) {
          jsDate = data.timestamp.toDate();
        } else if (data.timestamp) {
          jsDate = new Date(data.timestamp);
        }

        loaded.push({
          id: d.id,
          role: data.role,
          content: data.content,
          timestamp: jsDate
        });
      });

      if (loaded.length > 0) {
        setMessages(loaded);
      } else {
        // Hydrate database with default welcome message if newly created
        const welcomeDocRef = doc(db, msgsCollectionPath, "welcome");
        setDoc(welcomeDocRef, {
          role: "assistant",
          content: "👋 **Hello! I am your StudyVerse Companion.**\n\nI can help you analyze documents, generate flashcards, create study schedules, or answer tough exam questions based on your material. \n\nHow can I help you master your curriculum today?",
          timestamp: new Date()
        }).catch((err) => {
          handleFirestoreError(err, OperationType.WRITE, `sessions/${sessionId}/messages/welcome`);
        });
      }
    }, (error) => {
      // Fallback local init
      if (messages.length === 0) {
        setMessages([
          {
            id: "welcome",
            role: "assistant",
            content: "👋 **Hello! I am your StudyVerse Companion (Offline fallback mode).**\n\nI can help you analyze documents, generate flashcards, create study schedules, or answer tough exam questions based on your material. \n\nHow can I help you master your curriculum today?",
            timestamp: new Date()
          }
        ]);
      }
      handleFirestoreError(error, OperationType.LIST, msgsCollectionPath);
    });

    return () => unsubscribe();
  }, [sessionId]);

  // Scroll to bottom when messages list grows
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, voiceState]);

  // Clean up timers
  useEffect(() => {
    return () => {
      if (voiceTimerRef.current) clearTimeout(voiceTimerRef.current);
    };
  }, []);

  const exampleQuestions = [
    { text: "How can StudyVerse summarize textbooks?", val: "How can StudyVerse summarize textbooks and extract cognitive core concepts?" },
    { text: "Explain Cognitive Loading simply.", val: "Can you explain Cognitive Load Theory in simple terms for my psychology revision?" },
    { text: "How does the Constellation Map work?", val: "How does the Constellation Knowledge Map visualize course structures?" },
    { text: "Give me study tips for spaced recall.", val: "What are the best spacing protocols to arrest Ebbinghaus' forgetting curve?" }
  ];

  // Helper: Strip Markdown tags for Speech Synthesis voice output
  const cleanTextForSpeech = (txt: string): string => {
    return txt
      .replace(/[*#_`~]/gi, "") // Remove bold, headers, backticks, italic blocks
      .replace(/👋/g, "Hello!")
      .replace(/📂/g, "Document opened.")
      .replace(/❌/g, "Failed.")
      .replace(/⚠️/g, "Warning.")
      .replace(/\[.*?\]\(.*?\)/g, ""); // Remove markdown link syntax
  };

  // Speaks given text out loud using selected voice and speed
  const speakOutLoud = (rawText: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    window.speechSynthesis.cancel(); // Stop any active speech

    const cleaned = cleanTextForSpeech(rawText);
    const utterance = new SpeechSynthesisUtterance(cleaned);

    if (selectedVoiceName) {
      const activeVoice = voices.find(v => v.name === selectedVoiceName);
      if (activeVoice) {
        utterance.voice = activeVoice;
      }
    }

    utterance.rate = speechRate;

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
    };

    utterance.onerror = (e) => {
      console.error("Speech Synthesis Error:", e);
      setIsSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  // 3. Web Speech Recognition (Real-time Speech-to-text input!)
  const startVoiceMode = () => {
    if (voiceState === "listening") {
      stopVoiceMode(true);
      return;
    }

    setRecError(null);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Graceful Simulation Fallback for browsers/iframes without support
      setVoiceState("listening");
      setVoiceText("Listening closely to your voice (Simulation Mode)...");
      
      voiceTimerRef.current = setTimeout(() => {
        setVoiceState("processing");
        setVoiceText("Decoding speech waveforms...");
        
        voiceTimerRef.current = setTimeout(() => {
          const spokenQueries = [
            "Could you generate a study schedule outline for Cognitive Psychology?",
            "How can I use sensory registers to build mnemonic pegs?",
            "Are there interactive flashcard reviews available inside StudyVerse?",
            "What is active recall vs passive highlighted reading?"
          ];
          const selectedQuery = spokenQueries[Math.floor(Math.random() * spokenQueries.length)];
          
          sendMessage(selectedQuery);
          setVoiceState("idle");
          setVoiceText("Click 'Talk to StudyVerse' to speak");
          setActiveTab("chat"); // Return to chat view
        }, 1500);
      }, 3000);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setVoiceState("listening");
        setVoiceText("Listening... Speak clearly into your mic.");
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setVoiceText(`Received: "${transcript}"`);
          setVoiceState("processing");
          
          setTimeout(() => {
            sendMessage(transcript);
            setVoiceState("idle");
            setVoiceText("Click 'Talk to StudyVerse' to speak");
            setActiveTab("chat");
          }, 1000);
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech Recognition Error:", event.error);
        if (event.error === "not-allowed") {
          setRecError("Mic permission blocked. Please check browser settings or iframe permissions.");
        } else {
          setRecError(`Speech Error: ${event.error}`);
        }
        
        // Timeout back to idle
        setVoiceState("idle");
        setVoiceText("Permission required. Click below to retry.");
      };

      recognition.onend = () => {
        if (voiceState === "listening") {
          setVoiceState("idle");
        }
      };

      recognition.start();
    } catch (e) {
      console.error(e);
      setRecError("Initialization failed. Simulated mode supported.");
    }
  };

  const stopVoiceMode = (cancelled = false) => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {}
      recognitionRef.current = null;
    }

    if (voiceTimerRef.current) {
      clearTimeout(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }

    setVoiceState("idle");
    setVoiceText(cancelled ? "Voice recognition cancelled" : "Voice module standby");
  };

  // Process File upload in chatbot & index into Study context
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadedFileName(file.name);

    try {
      const convertToBase64 = (f: File): Promise<string> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(f);
          reader.onload = () => {
            const resStr = reader.result as string;
            const b64Idx = resStr.indexOf(";base64,");
            resolve(b64Idx !== -1 ? resStr.substring(b64Idx + 8) : resStr);
          };
          reader.onerror = (error) => reject(error);
        });
      };

      const base64Data = await convertToBase64(file);
      const response = await fetch("/api/sources/process-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          fileType: file.type,
          base64Data
        })
      });

      if (!response.ok) throw new Error("Upload failed");

      const newDoc = await response.json();
      setTempSources(prev => [...prev, newDoc]);

      // Save success notice to persistent Database
      const fileUploadedMsg = `📂 **Successfully onboarded "${file.name}"!**\n\nI have structured and indexed this document into active memory database. You can now ask specific questions or request summaries!`;
      
      const msgsCollectionPath = `sessions/${sessionId}/messages`;
      try {
        await addDoc(collection(db, msgsCollectionPath), {
          role: "assistant",
          content: fileUploadedMsg,
          timestamp: serverTimestamp()
        });
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.WRITE, msgsCollectionPath);
      }

      if (autoRead) {
        speakOutLoud(`Document successfully uploaded and saved database: ${file.name}`);
      }

    } catch (err) {
      console.error(err);
      const errText = `❌ **Failed to extract elements from "${file.name}".**\n\nPlease connect your Gemini API Key in Settings or paste text in the Note workspace!`;
      
      const msgsCollectionPath = `sessions/${sessionId}/messages`;
      try {
        await addDoc(collection(db, msgsCollectionPath), {
          role: "assistant",
          content: errText,
          timestamp: serverTimestamp()
        });
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.WRITE, msgsCollectionPath);
      }
    } finally {
      setIsUploading(false);
      setUploadedFileName(null);
    }
  };

  // Submit Text Input Message and save both query/response in database
  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    if (!sessionId) {
      console.error("Database connection outstanding");
      return;
    }

    // Stop speaking immediately when starting a new turn
    stopSpeaking();

    const userMsg = {
      role: "user" as const,
      content: trimmed,
      timestamp: serverTimestamp()
    };

    setInput("");
    setChatLoading(true);
    setIsTyping(true);

    try {
      // 1. Write student question to permanent Firestore DB
      const msgsCollectionPath = `sessions/${sessionId}/messages`;
      try {
        await addDoc(collection(db, msgsCollectionPath), userMsg);
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.WRITE, msgsCollectionPath);
      }

      // Ensure we query using backend pipeline
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, { role: "user", content: trimmed, id: "temp", timestamp: new Date() }].map(m => ({ role: m.role, content: m.content })),
          sources: tempSources,
          model: "gemini-3.5-flash"
        })
      });

      if (!response.ok) {
        throw new Error("Relay error");
      }

      const data = await response.json();
      
      // 2. Write AI response to permanent Firestore DB
      try {
        await addDoc(collection(db, msgsCollectionPath), {
          role: "assistant" as const,
          content: data.text,
          timestamp: serverTimestamp()
        });
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.WRITE, msgsCollectionPath);
      }

      // 3. Web Speech: Speak response dynamically if autoRead is enabled
      if (autoRead) {
        // Delay slightly for natural delivery rhythm
        setTimeout(() => {
          speakOutLoud(data.text);
        }, 300);
      }

    } catch (err) {
      console.error(err);
      const errResponseText = `⚠️ **Connection Timeout**\n\nI couldn't contact the live StudyVerse synthesis server. Check network setup or paste credentials!`;
      
      const msgsCollectionPath = `sessions/${sessionId}/messages`;
      try {
        await addDoc(collection(db, msgsCollectionPath), {
          role: "assistant" as const,
          content: errResponseText,
          timestamp: serverTimestamp()
        });
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.WRITE, msgsCollectionPath);
      }
    } finally {
      setChatLoading(false);
      setIsTyping(false);
    }
  };

  // Helper to format text line-breaks/simple-markdown
  const formatMessageText = (txt: string) => {
    if (!txt) return "";
    return txt.split("\n").map((line, idx) => {
      // Match headings: ## text
      if (line.startsWith("## ")) {
        return (
          <h3 key={idx} className="text-sm font-bold text-cyan-300 mt-2.5 mb-1 flex items-center space-x-1 font-sans">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mr-2 inline-block"></span>
            {line.substring(3)}
          </h3>
        );
      }
      if (line.startsWith("* ")) {
        return (
          <li key={idx} className="text-xs text-gray-300 list-disc ml-4 my-1">
            {formatBold(line.substring(2))}
          </li>
        );
      }
      if (line.match(/^\d+\.\s/)) {
        const matches = line.match(/^(\d+)\.\s(.*)/);
        if (matches) {
          return (
            <div key={idx} className="text-xs text-gray-300 pl-2 py-0.5 flex items-start space-x-1.5 my-1 text-left">
              <span className="text-purple-400 font-mono text-[10px] font-bold">{matches[1]}.</span>
              <span>{formatBold(matches[2])}</span>
            </div>
          );
        }
      }

      return (
        <p key={idx} className="text-xs text-slate-300 leading-relaxed mb-1.5 text-left">
          {formatBold(line)}
        </p>
      );
    });
  };

  const formatBold = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="text-white font-bold text-cyan-200">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div id="studyverse-chatbot-anchor" className="fixed bottom-6 right-6 z-50 font-sans">
      <AnimatePresence>
        {!isOpen ? (
          // Pulsing Glow Floating Launcher Bubble
          <motion.button
            id="chatbot-trigger-btn"
            layoutId="chatbot-wrapper"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            whileHover={{ scale: 1.1, translateY: -3 }}
            onClick={() => setIsOpen(true)}
            className="flex items-center justify-center h-14 w-14 rounded-full bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 shadow-xl shadow-purple-500/20 text-white cursor-pointer relative font-bold outline-none border border-white/10 group hover:shadow-cyan-400/25 transition-all"
          >
            {/* Ambient halo glow */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-600 to-cyan-400 scale-105 blur-md opacity-30 animate-pulse -z-10 group-hover:scale-115 transition-transform" />
            <Sparkles className="h-5.5 w-5.5 text-white animate-pulse" />
            
            {/* Keyboard shortcut tool-hint on hover */}
            <div className="absolute right-16 top-1/2 -translate-y-1/2 bg-[#090520]/90 border border-cyan-500/30 text-cyan-300 font-mono text-[10px] px-2.5 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl">
              Ctrl + K to Chat
            </div>

            {/* Visual Active Alert Badge for student attention */}
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-cyan-500 border-2 border-[#030014] items-center justify-center text-[8px] font-bold text-[#030014] font-mono">1</span>
            </span>
          </motion.button>
        ) : (
          // Fully Expanded Premium Glassmorphism Chatbot Panel
          <motion.div
            id="chatbot-window"
            layoutId="chatbot-wrapper"
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-[340px] sm:w-[390px] h-[590px] rounded-2xl glass-panel-heavy border border-purple-500/35 flex flex-col shadow-2xl overflow-hidden shadow-purple-950/50"
          >
            {/* Background Accent Backlight Glows */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/10 blur-[40px] -z-10 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-cyan-600/10 blur-[40px] -z-10 pointer-events-none" />

            {/* Chatbot Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center space-x-3 text-left">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-purple-500 to-[#0e0040] flex items-center justify-center p-1.5 shadow-lg shadow-purple-500/20 border border-purple-500/30">
                  {isSpeaking ? (
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      <Volume2 className="h-5 w-5 text-cyan-400" />
                    </motion.div>
                  ) : (
                    <Bot className="h-5 w-5 text-purple-300" />
                  )}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white tracking-wide uppercase flex items-center space-x-1.5">
                    <span>StudyVerse Companion</span>
                    <Sparkles className="h-3 w-3 text-cyan-400 inline animate-[pulse_1.5s_infinite]" />
                  </h3>
                  <div className="flex items-center space-x-1.5 pt-0.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <p className="text-[9px] text-cyan-300 font-mono tracking-wider uppercase flex items-center">
                      <span>Firestore Sync: Active</span>
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-1.5">
                {/* Auto Read Toggle Button */}
                <button
                  type="button"
                  onClick={() => setAutoRead(!autoRead)}
                  title={autoRead ? "Mute automatic spoken audio dialogue" : "Unmute automatic spoken audio dialogue"}
                  className={`h-7 w-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                    autoRead 
                      ? "bg-purple-600/20 text-purple-300 border-purple-500/40" 
                      : "bg-white/5 text-gray-500 border-white/5 hover:text-gray-300"
                  }`}
                >
                  {autoRead ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>

                {/* Synthesis configuration panel button */}
                <button
                  type="button"
                  onClick={() => setShowSpeechSettings(!showSpeechSettings)}
                  title="Acoustic Voice settings"
                  className={`h-7 w-7 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                    showSpeechSettings
                      ? "bg-cyan-500/20 text-cyan-300 border-cyan-400/40 rotate-45"
                      : "bg-white/5 text-gray-400 hover:text-white border-white/5"
                  }`}
                >
                  <Settings className="h-4 w-4" />
                </button>

                <button
                  id="chatbot-close-btn"
                  onClick={() => { setIsOpen(false); stopSpeaking(); stopVoiceMode(); }}
                  title="Close AI Tutor (Esc)"
                  className="h-7 w-7 rounded-lg hover:bg-white/5 border border-white/5 flex items-center justify-center text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Config Speech Settings dropdown dialog panel inside UI */}
            {showSpeechSettings && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                className="bg-[#090520] border-b border-purple-500/30 p-3 space-y-2.5 text-left text-xs"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-purple-300 border-b border-white/5 pb-1">
                  <span className="flex items-center gap-1">
                    <Languages className="h-3 w-3" />
                    <span>AUDIO COGNITION CONTROLS</span>
                  </span>
                  <button 
                    onClick={() => {
                      if (typeof window !== "undefined" && window.speechSynthesis) {
                        speakOutLoud("Audible synthesizer calibration sequence initiated.");
                      }
                    }}
                    className="text-cyan-400 hover:underline cursor-pointer"
                  >
                    Test Voice
                  </button>
                </div>
                
                {/* Voice Selection dropdown */}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 block font-mono">TUTOR ENUNCIATION:</label>
                  <select
                    value={selectedVoiceName}
                    onChange={(e) => {
                      setSelectedVoiceName(e.target.value);
                      speakOutLoud("Voice enunciation configured.");
                    }}
                    className="bg-slate-950 border border-white/10 w-full rounded-md px-2 py-1 text-[11px] text-gray-200 focus:outline-none focus:border-cyan-400 font-sans"
                  >
                    {voices.map(v => (
                      <option key={v.name} value={v.name}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                    {voices.length === 0 && (
                      <option>System Default (Resolving options...)</option>
                    )}
                  </select>
                </div>

                {/* Speech rate controller slider */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="space-y-0.5">
                    <label className="text-[10px] text-gray-400 block font-mono">CADENCE: {speechRate}x</label>
                    <input 
                      type="range"
                      min="0.8"
                      max="1.5"
                      step="0.05"
                      value={speechRate}
                      onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                      className="w-full accent-cyan-400 bg-zinc-800 rounded-lg cursor-pointer h-1"
                    />
                  </div>
                  <div className="flex items-end justify-end">
                    <button
                      onClick={() => { setSpeechRate(1.05); setSelectedVoiceName(""); }}
                      className="text-[10px] font-mono text-purple-400 hover:text-cyan-300 underline cursor-pointer"
                    >
                      RESET SETTINGS
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Mode Tabs (Chat Terminal vs Speech recognize pane) */}
            <div className="grid grid-cols-2 border-b border-white/5 p-1 bg-white/[0.01]">
              <button
                onClick={() => { setActiveTab("chat"); stopVoiceMode(); }}
                className={`py-1.5 text-[10.5px] font-bold font-mono tracking-wider rounded-lg transition-all cursor-pointer ${
                  activeTab === "chat" 
                    ? "bg-purple-600/25 text-purple-300 border border-purple-500/20" 
                    : "text-gray-400 hover:text-white"
                }`}
              >
                🎓 CHAT TERMINAL
              </button>
              <button
                onClick={() => { setActiveTab("voice"); stopSpeaking(); }}
                className={`py-1.5 text-[10.5px] font-bold font-mono tracking-wider rounded-lg transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
                  activeTab === "voice" 
                    ? "bg-cyan-600/25 text-cyan-300 border border-cyan-500/20 animate-pulse" 
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Headphones className="h-3 w-3" />
                <span>VOICE COGNIZANCE</span>
              </button>
            </div>

            {/* Messages Pane / Audio space */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0 relative bg-[#040111]/70">
              {activeTab === "chat" ? (
                <>
                  {messages.map((msg, idx) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex items-start space-x-2.5 ${msg.role === "user" ? "flex-row-reverse space-x-reverse" : "text-left"}`}
                    >
                      {/* Message Avatar Icon */}
                      <div className={`h-6.5 w-6.5 rounded-lg flex items-center justify-center shadow border shrink-0 ${
                        msg.role === "user" 
                          ? "bg-purple-900/40 text-purple-300 border-purple-500/25" 
                          : "bg-[#140f35] text-cyan-400 border-purple-500/10"
                      }`}>
                        {msg.role === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                      </div>

                      {/* Msg bubble container */}
                      <div className={`max-w-[78%] p-3 rounded-xl border relative text-left ${
                        msg.role === "user"
                          ? "bg-gradient-to-br from-[#1c1240] to-[#120a2e] text-purple-100 border-purple-500/30 rounded-tr-none shadow-md shadow-purple-950/20"
                          : "bg-gradient-to-br from-[#0c0825]/90 to-[#060417]/90 text-gray-200 border-white/5 rounded-tl-none shadow-md"
                      }`}>
                        {/* Interactive message speech voice read helper */}
                        {msg.role === "assistant" && (
                          <div className="absolute right-2 top-2 flex space-x-1">
                            {isSpeaking ? (
                              <button
                                title="Stop speaking"
                                onClick={stopSpeaking}
                                className="p-1 text-cyan-400 bg-cyan-400/10 hover:bg-cyan-400/25 rounded border border-cyan-400/20 cursor-pointer scale-75 animate-pulse"
                              >
                                <VolumeX className="h-3.5 w-3.5" />
                              </button>
                            ) : (
                              <button 
                                title="Speak out loud"
                                onClick={() => speakOutLoud(msg.content)}
                                className="p-1 text-gray-500 hover:text-cyan-400 bg-white/5 hover:bg-white/10 rounded border border-white/5 cursor-pointer opacity-50 hover:opacity-100 transition-all scale-75"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                        {formatMessageText(msg.content)}
                      </div>
                    </motion.div>
                  ))}

                  {isTyping && (
                    <div className="flex items-start space-x-2.5">
                      <div className="h-6.5 w-6.5 rounded-lg bg-[#140f35] border border-purple-500/10 text-cyan-400 flex items-center justify-center">
                        <Bot className="h-3.5 w-3.5 animate-bounce" />
                      </div>
                      <div className="bg-[#0c0825] border border-white/5 py-3.5 px-4 rounded-xl rounded-tl-none flex items-center space-x-1">
                        <div className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce" />
                        <div className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <div className="h-1.5 w-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  )}

                  {/* Suggestion pill chips (Staggered Entrance) */}
                  {messages.length <= 1 && (
                    <motion.div
                      initial="hidden"
                      animate="visible"
                      variants={{
                        hidden: { opacity: 0 },
                        visible: {
                          opacity: 1,
                          transition: { staggerChildren: 0.1, delayChildren: 0.3 }
                        }
                      }}
                      className="space-y-2 pt-2 text-left"
                    >
                      <p className="text-[10px] font-mono tracking-widest text-purple-300 uppercase font-semibold">
                        Suggested Inquiries:
                      </p>
                      <div className="grid grid-cols-1 gap-1.5">
                        {exampleQuestions.map((val, i) => (
                          <motion.button
                            key={i}
                            variants={{
                              hidden: { opacity: 0, x: -10 },
                              visible: { opacity: 1, x: 0 }
                            }}
                            onClick={() => sendMessage(val.val)}
                            className="w-full text-left py-2 px-3 rounded-lg bg-[#120d2c]/60 hover:bg-[#1f1747]/80 border border-purple-500/10 hover:border-purple-500/35 text-purple-200 hover:text-white transition-all text-[11px] leading-snug cursor-pointer flex items-center justify-between group"
                          >
                            <span>{val.text}</span>
                            <ChevronRight className="h-3.5 w-3.5 text-purple-400 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </>
              ) : (
                /* VOICE MODE PANEL */
                <div className="h-full flex flex-col items-center justify-center space-y-6 text-center py-6">
                  {/* Glowing Soundwave Orb Sphere */}
                  <div className="relative flex items-center justify-center">
                    <motion.div
                      animate={{
                        scale: voiceState === "listening" ? [1, 1.15, 1] : 1,
                        rotate: 360
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 4,
                        ease: "linear"
                      }}
                      className={`h-28 w-28 rounded-full border relative flex items-center justify-center filter backdrop-blur-sm transition-colors ${
                        voiceState === "listening" 
                          ? "bg-cyan-500/20 border-cyan-400/40" 
                          : "bg-gradient-to-tr from-cyan-500/10 via-indigo-600/10 to-purple-500/10 border-purple-500/20"
                      }`}
                    >
                      {/* Rotating halo ring */}
                      <div className="absolute inset-2 rounded-full border border-dashed border-cyan-500/20 animate-[spin_12s_infinite_linear]" />
                      <Mic className={`h-11 w-11 ${voiceState === "listening" ? "text-cyan-400 scale-110" : "text-purple-300"} transition-all`} />
                    </motion.div>

                    {/* Expandable pulse particles */}
                    {voiceState === "listening" && (
                      <>
                        <div className="absolute inset-0 rounded-full bg-cyan-400/10 animate-ping" />
                        <div className="absolute -inset-4 rounded-full bg-[#ec4899]/5 animate-ping [animation-delay:0.5s]" />
                      </>
                    )}
                  </div>

                  {/* Sound Wave Spectrum Equalizer */}
                  {voiceState === "listening" ? (
                    <div className="flex items-end justify-center space-x-1.5 h-10 w-full max-w-[200px]">
                      {[
                        { h: "100%", delay: "0.1s" },
                        { h: "60%", delay: "0.3s" },
                        { h: "85%", delay: "0s" },
                        { h: "45%", delay: "0.4s" },
                        { h: "90%", delay: "0.2s" },
                        { h: "70%", delay: "0.5s" },
                        { h: "50%", delay: "0.35s" }
                      ].map((bar, idx) => (
                        <motion.div
                          key={idx}
                          animate={{
                            height: ["20%", bar.h, "25%"]
                          }}
                          transition={{
                            repeat: Infinity,
                            duration: 0.9,
                            ease: "easeInOut",
                            delay: parseFloat(bar.delay)
                          }}
                          className="w-1.5 bg-gradient-to-t from-purple-500 to-cyan-400 rounded-full"
                          style={{ height: "40%" }}
                        />
                      ))}
                    </div>
                  ) : voiceState === "processing" ? (
                    <div className="flex items-center space-x-2 text-cyan-400 py-3.5">
                      <RefreshCw className="h-5 w-5 animate-spin" />
                      <span className="text-xs font-mono font-bold tracking-wider">COGNITIVE SPEECH DIALYSIS</span>
                    </div>
                  ) : (
                    <div className="h-10 flex items-center justify-center">
                      <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">Acoustic System Ready</span>
                    </div>
                  )}

                  <div className="space-y-2 px-4">
                    <h4 className="text-sm font-bold text-white">Interactive Voice Portal</h4>
                    
                    <p className={`text-[12px] font-mono p-3 rounded-lg border leading-relaxed ${
                      voiceState === "listening" 
                        ? "text-cyan-300 bg-cyan-950/20 border-cyan-800/40 animate-pulse" 
                        : "text-gray-400 bg-slate-950/40 border-white/5"
                    }`}>
                      "{voiceText}"
                    </p>

                    {recError ? (
                      <p className="text-[10px] text-rose-400 font-semibold max-w-[250px] mx-auto">
                        ⚠️ {recError}
                      </p>
                    ) : (
                      <p className="text-[10px] text-gray-500 max-w-[250px] mx-auto">
                        Speak directly into your microphone. StudyVerse transcribes questions, aligns textbooks, and answers audibly.
                      </p>
                    )}
                  </div>

                  {/* Interactive Button to invoke Web Speech Recognition */}
                  <div className="flex space-x-2.5">
                    {voiceState === "idle" ? (
                      <button
                        onClick={startVoiceMode}
                        className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-cyan-400 text-white text-xs font-bold font-mono tracking-wider px-5 py-3 rounded-lg border border-purple-400/30 flex items-center space-x-2 shadow-lg shadow-purple-950/30 cursor-pointer transition-all hover:scale-105"
                      >
                        <Mic className="h-4 w-4" />
                        <span>TALK TO STUDYVERSE</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => stopVoiceMode(true)}
                        className="bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold font-mono tracking-wider px-5 py-2.5 rounded-lg border border-white/10 flex items-center space-x-2 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                        <span>CANCEL</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Hidden Input field for file attachment */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              className="hidden"
              accept=".pdf,.doc,.docx,.txt,.csv,.json,.png,.jpg,.jpeg text/*"
            />

            {/* Chatbot Form Input Area */}
            {activeTab === "chat" && (
              <div className="p-3 border-t border-white/10 bg-white/[0.01]">
                {/* File Upload Indicator Overlay inside Form */}
                {isUploading && (
                  <div className="mb-2 bg-[#0d0724] border border-cyan-500/25 rounded-lg p-2.5 flex items-center justify-between text-left">
                    <div className="flex items-center space-x-2">
                      <RefreshCw className="h-4 w-4 text-cyan-400 animate-spin" />
                      <span className="text-[10.5px] font-mono text-cyan-300">
                        Analyzing "{uploadedFileName?.substring(0, 20)}..."
                      </span>
                    </div>
                    <span className="text-[9px] font-semibold text-gray-400 tracking-wider font-mono">DATABASE INGEST</span>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <div className="flex items-center bg-[#130d2e]/85 rounded-xl border border-purple-500/20 px-2 py-1.5 focus-within:border-cyan-500 transition-all flex-1">
                    
                    {/* Unique Attachment Clasp (visually distinct file upload button) */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="Upload study guide file to database index"
                      className="p-1.5 h-8.5 w-8.5 rounded-lg text-gray-400 hover:text-cyan-400 hover:bg-white/5 cursor-pointer flex items-center justify-center border border-transparent hover:border-cyan-500/30"
                    >
                      <Paperclip className="h-4 w-4" />
                    </button>

                    <input
                      ref={chatInputRef}
                      type="text"
                      placeholder="Ask the AI Tutor anything..."
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") sendMessage(input);
                      }}
                      className="flex-1 bg-transparent border-0 ring-0 outline-none text-xs text-white placeholder-gray-500 py-1 px-2 focus:ring-0"
                    />

                    {/* Spark Voice mode shortcut */}
                    <button
                      type="button"
                      onClick={() => { setActiveTab("voice"); stopSpeaking(); }}
                      title="Open Voice Speech Portal"
                      className="p-1.5 h-8.5 w-8.5 rounded-lg text-purple-400 hover:text-cyan-400 hover:bg-white/5 cursor-pointer flex items-center justify-center border border-transparent hover:border-purple-500/30"
                    >
                      <Mic className="h-4 w-4 animate-pulse" />
                    </button>
                  </div>

                  {/* Send Button */}
                  <button
                    onClick={() => sendMessage(input)}
                    disabled={!input.trim() || chatLoading}
                    className="h-10 w-10 rounded-xl bg-gradient-to-tr from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-cyan-400 flex items-center justify-center text-white disabled:opacity-45 disabled:pointer-events-none shadow-md shadow-purple-500/10 cursor-pointer transition-all hover:scale-[1.04]"
                  >
                    <Send className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
