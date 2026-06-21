import React, { useState, useRef, useEffect } from "react";
import { 
  Plus, 
  Trash2, 
  Send, 
  Sparkles, 
  FileText, 
  FileCode, 
  GraduationCap, 
  MessageSquare, 
  Award, 
  Layers, 
  Mic, 
  MicOff, 
  Volume2, 
  AudioLines, 
  ChevronRight, 
  HelpCircle, 
  RefreshCw, 
  ArrowRight,
  Upload,
  Check,
  ChevronDown,
  Youtube,
  Globe,
  FileDown,
  Video
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ChatMessage, SourceDocument, QuizQuestion, Flashcard, PodcastEpisode } from "../types";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";

export default function InteractiveDemo() {
  // Preset default sources list
  const [sources, setSources] = useState<SourceDocument[]>([
    {
      id: "src-1",
      title: "Cognitive Load Theory Paper.txt",
      type: "pdf",
      size: "24 KB",
      content: "Cognitive Load Theory (CLT) is structured around the limitations of human working memory. While long-term memory has vast capacity, working memory can only hold about 4 to 7 items at once. When learning materials are overly cluttered (split-attention effect), cognitive load becomes too high, rendering proper schema acquisition impossible. Effective instruction minimizes extraneous load to maximize generative learning."
    },
    {
      id: "src-2",
      title: "Memory Retention & Spacing.log",
      type: "doc",
      size: "14 KB",
      content: "Passive reading and highlighter usage construct an 'illusion of competence'—the false feeling of mastery. Spaced repetition forces retrieval of information right as the brain is about to forget it, greatly consolidating neural memory pathways. Self-testing, active recall, and quizzes outperform passive review by upwards of 150% in retention benchmarks."
    }
  ]);

  const [selectedSourceIds, setSelectedSourceIds] = useState<string[]>(["src-1", "src-2"]);
  const [activeTab, setActiveTab] = useState<"chat" | "quiz" | "flashcards" | "podcast">("chat");
  const [activeModel, setActiveModel] = useState<string>("gemini-3.5-flash");

  // Chat States
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "msg-1",
      role: "assistant",
      content: "Hello! I am **StudyVerse AI**, your adaptive knowledge explorer. I've analyzed your selected context sources. Ask me anything, or generate quizzes, flashcards, or a podcast from the panels!",
      timestamp: new Date()
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Source Creation Input States
  const [showAddSource, setShowAddSource] = useState(false);
  const [addSourceTab, setAddSourceTab] = useState<"file" | "text" | "youtube" | "web">("file");
  const [newSourceTitle, setNewSourceTitle] = useState("");
  const [newSourceBody, setNewSourceBody] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [isProcessingSource, setIsProcessingSource] = useState(false);
  const [processingStatus, setProcessingStatus] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Quiz States
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [isQuizLoading, setIsQuizLoading] = useState(false);

  // Flashcards States
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [isCardsLoading, setIsCardsLoading] = useState(false);

  // Podcast States
  const [podcast, setPodcast] = useState<PodcastEpisode | null>(null);
  const [isPodcastLoading, setIsPodcastLoading] = useState(false);
  const [podcastPlaying, setPodcastPlaying] = useState(false);
  const [currentPodcastLineIdx, setCurrentPodcastLineIdx] = useState(0);
  const podcastIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Simulated Dictation Voice State
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);

  // Scroll anchor for Chat
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Globally register Escape key to close the onboard source modal if active
  useKeyboardShortcuts([
    {
      key: "Escape",
      handler: () => {
        if (showAddSource) {
          setShowAddSource(false);
        }
      }
    }
  ]);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isChatLoading]);

  // Handle active podcast player interval
  useEffect(() => {
    if (podcastPlaying && podcast) {
      podcastIntervalRef.current = setInterval(() => {
        setCurrentPodcastLineIdx(prev => {
          if (prev >= (podcast.segments.length - 1)) {
            setPodcastPlaying(false);
            if (podcastIntervalRef.current) clearInterval(podcastIntervalRef.current);
            return 0;
          }
          return prev + 1;
        });
      }, 5500); // Progress line every 5.5 seconds
    } else {
      if (podcastIntervalRef.current) {
        clearInterval(podcastIntervalRef.current);
      }
    }
    return () => {
      if (podcastIntervalRef.current) clearInterval(podcastIntervalRef.current);
    };
  }, [podcastPlaying, podcast]);

  // Methods
  const toggleSourceSelection = (id: string) => {
    if (selectedSourceIds.includes(id)) {
      setSelectedSourceIds(selectedSourceIds.filter(item => item !== id));
    } else {
      setSelectedSourceIds([...selectedSourceIds, id]);
    }
  };

  const handleAddCustomSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSourceTitle || !newSourceBody) return;
    const newDoc: SourceDocument = {
      id: `src-${Date.now()}`,
      title: newSourceTitle.endsWith(".txt") ? newSourceTitle : `${newSourceTitle}.txt`,
      type: "text",
      size: `${Math.round(newSourceBody.length / 1024 * 10) / 10} KB`,
      content: newSourceBody
    };
    setSources([...sources, newDoc]);
    setSelectedSourceIds([...selectedSourceIds, newDoc.id]);
    setNewSourceTitle("");
    setNewSourceBody("");
    setShowAddSource(false);
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const resultStr = reader.result as string;
        const base64Index = resultStr.indexOf(";base64,");
        if (base64Index !== -1) {
          resolve(resultStr.substring(base64Index + 8));
        } else {
          resolve(resultStr);
        }
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const processUploadedFile = async (file: File) => {
    setIsProcessingSource(true);
    setProcessingStatus(`Analyzing "${file.name}" with server-side AI...`);
    try {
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
      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Failed to process file.");
      }
      const newDoc = await response.json();
      setSources(prev => [...prev, newDoc]);
      setSelectedSourceIds(prev => [...prev, newDoc.id]);
      setShowAddSource(false);
    } catch (err: any) {
      console.error(err);
      alert(`File Processing Error: ${err.message || "Failed to read this file format."}`);
    } finally {
      setIsProcessingSource(false);
      setProcessingStatus("");
    }
  };

  const processUrlOnboarding = async (type: "youtube" | "web") => {
    if (!urlInput.trim()) return;
    setIsProcessingSource(true);
    setProcessingStatus(type === "youtube" ? "Generating lecture briefings for YouTube URL..." : "Extracting article context from webpage...");
    try {
      const response = await fetch("/api/sources/process-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: urlInput,
          type
        })
      });
      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Failed to parse content.");
      }
      const newDoc = await response.json();
      setSources(prev => [...prev, newDoc]);
      setSelectedSourceIds(prev => [...prev, newDoc.id]);
      setUrlInput("");
      setShowAddSource(false);
    } catch (err: any) {
      console.error(err);
      alert(`URL Fetching Error: ${err.message || "The server could not read this link."}`);
    } finally {
      setIsProcessingSource(false);
      setProcessingStatus("");
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processUploadedFile(e.target.files[0]);
    }
  };

  const handleDeleteSource = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSources(sources.filter(item => item.id !== id));
    setSelectedSourceIds(selectedSourceIds.filter(item => item !== id));
  };

  // Chat API Call
  const handleChatSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!userInput.trim()) return;

    const userMsg = userInput;
    setUserInput("");
    
    // Add message to chat list
    const newUserMessage: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: "user",
      content: userMsg,
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, newUserMessage]);
    setIsChatLoading(true);

    try {
      const activeSources = sources.filter(s => selectedSourceIds.includes(s.id));
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatMessages, newUserMessage].map(m => ({ role: m.role, content: m.content })),
          sources: activeSources,
          model: activeModel
        })
      });

      if (!response.ok) {
        throw new Error("Chat failed to resolve connection");
      }

      const data = await response.json();
      setChatMessages(prev => [
        ...prev,
        {
          id: `msg-ai-${Date.now()}`,
          role: "assistant",
          content: data.text,
          timestamp: new Date()
        }
      ]);
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [
        ...prev,
        {
          id: `msg-err-${Date.now()}`,
          role: "assistant",
          content: "⚠️ **Developer Alert**: Error connecting to the local server. Make sure your dependencies are built properly or enter your real API key in `Settings > Secrets`.",
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Quiz API Call
  const generateQuiz = async () => {
    setIsQuizLoading(true);
    setQuizCompleted(false);
    setCurrentQuizIdx(0);
    setSelectedAnswer(null);
    setQuizScore(0);
    
    try {
      const activeSources = sources.filter(s => selectedSourceIds.includes(s.id));
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sources: activeSources })
      });
      const data = await response.json();
      setQuizQuestions(data.quiz || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsQuizLoading(false);
    }
  };

  const handleSelectQuizAnswer = (optionChar: string) => {
    if (selectedAnswer !== null) return; // Prevent changing after choosing
    setSelectedAnswer(optionChar);
    const correct = quizQuestions[currentQuizIdx].correctAnswer.includes(optionChar);
    if (correct) {
      setQuizScore(prev => prev + 1);
    }
  };

  const handleNextQuizQuestion = () => {
    setSelectedAnswer(null);
    if (currentQuizIdx < quizQuestions.length - 1) {
      setCurrentQuizIdx(prev => prev + 1);
    } else {
      setQuizCompleted(true);
    }
  };

  // Flashcards API Call
  const generateFlashcards = async () => {
    setIsCardsLoading(true);
    setCurrentCardIdx(0);
    setIsCardFlipped(false);
    try {
      const activeSources = sources.filter(s => selectedSourceIds.includes(s.id));
      const response = await fetch("/api/generate-flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sources: activeSources })
      });
      const data = await response.json();
      setFlashcards(data.flashcards || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsCardsLoading(false);
    }
  };

  // Podcast API Call
  const generatePodcast = async () => {
    setIsPodcastLoading(true);
    setPodcastPlaying(false);
    setCurrentPodcastLineIdx(0);
    try {
      const activeSources = sources.filter(s => selectedSourceIds.includes(s.id));
      const response = await fetch("/api/generate-podcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sources: activeSources })
      });
      const data = await response.json();
      setPodcast(data.podcast || null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsPodcastLoading(false);
    }
  };

  // Simulated Voice Dictation Capture
  const handleToggleVoiceMode = () => {
    if (isRecordingVoice) {
      setIsRecordingVoice(false);
    } else {
      setIsRecordingVoice(true);
      // Simulate typing text after a 2.5 second delay
      setTimeout(() => {
        setUserInput("What are the key elements of Cognitive Load Theory described in my notes?");
        setIsRecordingVoice(false);
      }, 2500);
    }
  };

  // Pre-load Quiz, Flashcard and Podcast if tabs opened empty
  useEffect(() => {
    if (activeTab === "quiz" && quizQuestions.length === 0 && !isQuizLoading) {
      generateQuiz();
    } else if (activeTab === "flashcards" && flashcards.length === 0 && !isCardsLoading) {
      generateFlashcards();
    } else if (activeTab === "podcast" && !podcast && !isPodcastLoading) {
      generatePodcast();
    }
  }, [activeTab]);

  return (
    <section id="demo" className="py-24 relative overflow-hidden bg-[#030014]/40 border-b border-white/5">
      
      {/* Background spotlights */}
      <div className="absolute top-1/4 right-[10%] w-[450px] h-[450px] rounded-full bg-purple-500/5 blur-[120px] -z-10" />
      <div className="absolute bottom-1/4 left-[5%] w-[450px] h-[450px] rounded-full bg-cyan-500/5 blur-[120px] -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title elements */}
        <div className="text-center space-y-4 mb-16">
          <span className="text-xs font-mono font-bold tracking-widest text-[#a78bfa] uppercase">
            LIVE SANDBOX STUDIO
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
            Step Into the StudyVerse. <br />
            <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Interactive Learning Playground
            </span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-sm">
            Experience our NotebookLM-themed learning dashboard. Select workspace sources on the left and engage our intelligent multi-modal generator tabs on the right.
          </p>
        </div>

        {/* Outer Split Pane Structure */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Sources Sidebar (lg:col-span-4) */}
          <div className="lg:col-span-4 bg-[#0a0624]/60 backdrop-blur-xl border border-purple-500/10 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-purple-400" />
                <h3 className="text-sm font-bold text-white tracking-wide uppercase font-mono">
                  Sources ({sources.length})
                </h3>
              </div>
              <button
                onClick={() => setShowAddSource(!showAddSource)}
                className="flex items-center space-x-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors bg-cyan-950/20 hover:bg-cyan-950/40 border border-cyan-500/20 px-2 py-1 rounded-lg cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>Add Source</span>
              </button>
            </div>

            {/* Custom Source Adding Form */}
            <AnimatePresence>
              {showAddSource && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 bg-[#0c082e]/85 border border-purple-500/35 p-4 rounded-xl space-y-4 overflow-hidden text-left shadow-lg"
                >
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="text-[11px] font-bold font-mono tracking-wider uppercase text-purple-300">
                      Onboard Study Source
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAddSource(false)}
                      className="text-[11px] text-purple-400 hover:text-cyan-400 transition-colors font-mono cursor-pointer"
                      title="Close source panel (Esc)"
                    >
                      Cancel (Esc)
                    </button>
                  </div>

                  {/* Tab Selector */}
                  <div className="grid grid-cols-4 gap-1 p-0.5 bg-white/5 rounded-lg border border-white/5">
                    {[
                      { id: "file", label: "File", icon: FileText },
                      { id: "text", label: "Note", icon: FileCode },
                      { id: "youtube", label: "YouTube", icon: Youtube },
                      { id: "web", label: "Web", icon: Globe }
                    ].map((tab) => {
                      const Icon = tab.icon;
                      const isSel = addSourceTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setAddSourceTab(tab.id as any)}
                          className={`flex flex-col sm:flex-row items-center justify-center space-y-0.5 sm:space-y-0 sm:space-x-1 py-1 px-1 rounded-md text-[10px] font-bold cursor-pointer transition-all ${
                            isSel 
                              ? "bg-purple-600 text-white shadow-md shadow-purple-500/30" 
                              : "text-gray-400 hover:text-white"
                          }`}
                        >
                          <Icon className="h-3 w-3" />
                          <span className="hidden leading-none min-[320px]:inline">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Tab Contents */}
                  {isProcessingSource ? (
                    <div className="flex flex-col items-center justify-center py-6 px-3 space-y-3 bg-[#07041a] rounded-lg border border-purple-500/10 text-center">
                      <RefreshCw className="h-7 w-7 text-cyan-400 animate-spin" />
                      <p className="text-[11px] text-purple-300 font-mono animate-pulse font-semibold">
                        {processingStatus || "Studying source data..."}
                      </p>
                      <p className="text-[9.5px] text-gray-500 max-w-[220px]">
                        Please wait while server-side Gemini extracts context structures and indexes details.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {/* FILE TAB */}
                      {addSourceTab === "file" && (
                        <div
                          onDragEnter={handleDrag}
                          onDragOver={handleDrag}
                          onDragLeave={handleDrag}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          className={`border border-dashed p-6 rounded-xl text-center cursor-pointer transition-all ${
                            dragActive
                              ? "border-cyan-400 bg-cyan-950/20 shadow-cyan-500/10 shadow-lg"
                              : "border-purple-500/20 bg-purple-950/5 hover:border-purple-500/40 hover:bg-purple-950/10"
                          }`}
                        >
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                            accept=".pdf,.doc,.docx,.txt,.csv,.json,.png,.jpg,.jpeg,.mp3,.mp4,.wav"
                          />
                          <Upload className="h-6 w-6 text-purple-400 mx-auto mb-2 animate-pulse" />
                          <p className="text-xs font-bold text-white leading-normal">
                            Drag & Drop Any File Here
                          </p>
                          <p className="text-[10px] text-gray-500 mt-1">
                            Supports PDF, DOCX, MP4, MP3, TXT, CSV, JPEG
                          </p>
                          <div className="inline-block mt-3 bg-purple-500/10 hover:bg-purple-500/25 text-purple-300 text-[10px] tracking-wide font-mono rounded-lg px-2.5 py-1 border border-purple-500/25">
                            Browse Files
                          </div>
                        </div>
                      )}

                      {/* TEXT TAB */}
                      {addSourceTab === "text" && (
                        <form onSubmit={handleAddCustomSource} className="space-y-3">
                          <input
                            type="text"
                            placeholder="Note Title (e.g., Fraction notes)"
                            value={newSourceTitle}
                            onChange={(e) => setNewSourceTitle(e.target.value)}
                            required
                            className="w-full bg-[#120e29] border border-white/10 rounded-lg py-1.5 px-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                          />
                          <textarea
                            placeholder="Type or paste study text content..."
                            rows={3}
                            value={newSourceBody}
                            onChange={(e) => setNewSourceBody(e.target.value)}
                            required
                            className="w-full bg-[#120e29] border border-white/10 rounded-lg py-1.5 px-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                          />
                          <button
                            type="submit"
                            className="w-full bg-purple-600 hover:bg-purple-500 text-white font-semibold py-1.5 rounded-lg text-xs cursor-pointer"
                          >
                            Add Pasted Note
                          </button>
                        </form>
                      )}

                      {/* YOUTUBE TAB */}
                      {addSourceTab === "youtube" && (
                        <div className="space-y-3">
                          <input
                            type="text"
                            placeholder="YouTube URL (https://youtube.com/watch?v=...)"
                            value={urlInput}
                            onChange={(e) => setUrlInput(e.target.value)}
                            className="w-full bg-[#120e29] border border-white/10 rounded-lg py-1.5 px-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                          />
                          <button
                            type="button"
                            onClick={() => processUrlOnboarding("youtube")}
                            className="w-full bg-red-600 hover:bg-red-500 text-white font-semibold py-1.5 rounded-lg text-xs cursor-pointer flex items-center justify-center space-x-1"
                          >
                            <Youtube className="h-3.5 w-3.5" />
                            <span>Ingest & Create Transcript Summaries</span>
                          </button>
                        </div>
                      )}

                      {/* WEBSITE TAB */}
                      {addSourceTab === "web" && (
                        <div className="space-y-3">
                          <input
                            type="text"
                            placeholder="Website URL (https://wikipedia.org/...)"
                            value={urlInput}
                            onChange={(e) => setUrlInput(e.target.value)}
                            className="w-full bg-[#120e29] border border-white/10 rounded-lg py-1.5 px-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                          />
                          <button
                            type="button"
                            onClick={() => processUrlOnboarding("web")}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-1.5 rounded-lg text-xs cursor-pointer flex items-center justify-center space-x-1"
                          >
                            <Globe className="h-3.5 w-3.5" />
                            <span>Scrape & Link Web Page</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Source Items Checklist */}
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {sources.map((src) => {
                const isSelected = selectedSourceIds.includes(src.id);
                return (
                  <div
                    key={src.id}
                    onClick={() => toggleSourceSelection(src.id)}
                    className={`group relative p-3 rounded-xl border transition-all duration-300 cursor-pointer text-left ${
                      isSelected
                        ? "bg-purple-600/10 border-purple-500/30 shadow-md shadow-purple-500/5"
                        : "bg-white/[0.01] border-white/5 hover:border-white/15"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-2 max-w-[85%]">
                        <div className={`mt-0.5 p-1.5 rounded-lg ${
                          src.type === "pdf" ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" :
                          src.type === "youtube" ? "bg-red-500/10 text-red-500 border border-red-500/20" :
                          src.type === "video" ? "bg-sky-500/10 text-sky-400 border border-sky-500/20" :
                          src.type === "web" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                          src.type === "text" ? "bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20" :
                          "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                        }`}>
                          {src.type === "youtube" ? <Youtube className="h-4 w-4" /> :
                           src.type === "web" ? <Globe className="h-4 w-4" /> :
                           src.type === "video" ? <Video className="h-4 w-4" /> :
                           <FileText className="h-4 w-4" />}
                        </div>
                        <div className="space-y-0.5 text-left">
                          <h4 className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors line-clamp-1">
                            {src.title}
                          </h4>
                          <span className="text-[10px] text-gray-500 block">
                            Size: {src.size || "Unknown"} • {isSelected ? "Linked to LLM context" : "Deselected"}
                          </span>
                        </div>
                      </div>
                      
                      {/* Controls and checkbox */}
                      <div className="flex items-center space-x-1">
                        <div className={`w-4 w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                          isSelected ? "bg-purple-500 border-purple-400" : "border-white/20"
                        }`}>
                          {isSelected && <Check className="h-3 w-3 text-white stroke-[3px]" />}
                        </div>
                        <button
                          onClick={(e) => handleDeleteSource(src.id, e)}
                          className="text-gray-500 hover:text-red-400 p-1 opacity-100 min-[900px]:opacity-0 min-[900px]:group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    {/* Excerpt */}
                    <p className="text-[10.5px] text-gray-400 line-clamp-2 mt-2 leading-tight">
                      {src.content}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Informational Hint */}
            <div className="mt-5 p-3 rounded-xl bg-purple-500/5 border border-purple-500/10 text-left">
              <span className="text-[10px] text-purple-400 font-bold uppercase block mb-1">
                Active Source Matrix
              </span>
              <p className="text-[11px] text-gray-400 leading-normal">
                Checkboxes link documents to the context window. Your chats, quizzes, flashcards and podcasts will regenerate automatically using the materials checked above!
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: Interactive Workspaces Tabs (lg:col-span-8) */}
          <div className="lg:col-span-8 bg-[#0a0624]/60 backdrop-blur-xl border border-purple-500/10 rounded-2xl shadow-xl overflow-hidden flex flex-col min-h-[550px]">
            
            {/* Tabs Navigation Header and Model Selector */}
            <div className="bg-[#120e2e]/90 border-b border-white/5 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              
              {/* Tab options selectors */}
              <div className="flex p-1 bg-white/5 rounded-xl border border-white/5 space-x-1">
                {[
                  { id: "chat", label: "AI Chat", icon: MessageSquare },
                  { id: "quiz", label: "Quizzes", icon: Award },
                  { id: "flashcards", label: "Flashcards", icon: Layers },
                  { id: "podcast", label: "Podcast", icon: AudioLines }
                ].map((tab) => {
                  const TabIcon = tab.icon;
                  const isCurTab = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all duration-300 ${
                        isCurTab
                          ? "bg-purple-600 text-white shadow-lg shadow-purple-500/20"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      <TabIcon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Model Selector Dropdown */}
              <div className="flex items-center space-x-2 justify-end">
                <span className="text-[10px] font-mono text-gray-500 uppercase">
                  LLM Model:
                </span>
                <div className="relative">
                  <select
                    value={activeModel}
                    onChange={(e) => setActiveModel(e.target.value)}
                    className="appearance-none bg-purple-950/40 hover:bg-purple-950/60 border border-purple-500/30 rounded-xl px-3 py-1.5 pr-8 text-xs font-semibold text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
                  >
                    <option value="gemini-3.5-flash">⚡ Gemini 3.5 Flash</option>
                    <option value="gemini-3.1-pro-preview">🧠 Gemini 3.1 Pro (Thinking)</option>
                    <option value="gemini-3.1-flash-lite">🔥 StudyVerse Lite</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 pointer-events-none" />
                </div>
              </div>

            </div>

            {/* TAB CORNER SUB-VIEWS */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              
              {/* TAB 1: AI Chat View */}
              {activeTab === "chat" && (
                <div className="flex-1 flex flex-col justify-between h-[450px]">
                  
                  {/* Message Stream */}
                  <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1 max-h-[350px]">
                    {chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex space-x-2.5 text-left ${
                          msg.role === "user" ? "justify-end" : "justify-start"
                        }`}
                      >
                        {msg.role !== "user" && (
                          <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center shrink-0">
                            <Sparkles className="h-4 w-4 text-white animate-pulse" />
                          </div>
                        )}
                        <div className={`p-3.5 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                          msg.role === "user"
                            ? "bg-purple-600 text-white rounded-tr-none"
                            : "bg-[#120e2e] border border-purple-500/10 text-gray-100 rounded-tl-none font-light"
                        }`}>
                          {/* Basic inline markdown bullet point expansion formatting replacement logic */}
                          <div className="space-y-2 whitespace-pre-wrap">
                            {msg.content.split("\n").map((line, i) => {
                              if (line.startsWith("## ")) {
                                return <h3 key={i} className="text-sm font-bold text-purple-300 mt-2">{line.replace("## ", "")}</h3>;
                              }
                              if (line.startsWith("### ")) {
                                return <h4 key={i} className="text-xs font-bold text-cyan-300 mt-2">{line.replace("### ", "")}</h4>;
                              }
                              if (line.startsWith("* ") || line.startsWith("- ")) {
                                return <li key={i} className="ml-4 list-disc text-gray-200">{line.substring(2)}</li>;
                              }
                              // Replace bold text **abc** inside regular spans
                              const boldRegex = /\*\*(.*?)\*\*/g;
                              if (boldRegex.test(line)) {
                                const parts = line.split(boldRegex);
                                return (
                                  <p key={i}>
                                    {parts.map((p, idx) => idx % 2 === 1 ? <strong key={idx} className="font-extrabold text-[#c084fc]">{p}</strong> : p)}
                                  </p>
                                );
                              }
                              return <p key={i}>{line}</p>;
                            })}
                          </div>
                        </div>
                        {msg.role === "user" && (
                          <div className="h-8 w-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0 text-cyan-400 font-mono text-xs font-bold">
                            U
                          </div>
                        )}
                      </div>
                    ))}
                    
                    {isChatLoading && (
                      <div className="flex space-x-2.5 text-left justify-start">
                        <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center shrink-0">
                          <RefreshCw className="h-4 w-4 text-white animate-spin" />
                        </div>
                        <div className="bg-[#120e2e] border border-purple-500/10 p-4 rounded-2xl rounded-tl-none max-w-[85%]">
                          <span className="text-xs font-medium text-purple-300 animate-pulse flex items-center space-x-1.5">
                            <span>StudyVerse AI is reading sources & thinking...</span>
                          </span>
                        </div>
                      </div>
                    )}
                    <div ref={chatBottomRef} />
                  </div>

                  {/* Suggestion prompt cards */}
                  <div className="mb-4">
                    <span className="text-[9px] font-mono tracking-widest text-[#a78bfa] uppercase block mb-2 text-left">
                      Quick Questions
                    </span>
                    <div className="flex gap-2 overflow-x-auto pb-1.5">
                      {[
                        "What is working memory capacity?",
                        "How does active recall beat passive reading?",
                        "Summarize the Cognitive Load findings."
                      ].map((prompt, pIdx) => (
                        <button
                          key={pIdx}
                          onClick={() => {
                            setUserInput(prompt);
                          }}
                          className="bg-white/5 hover:bg-white/10 text-gray-300 text-[10.5px] py-1 px-3 rounded-lg border border-white/5 cursor-pointer shrink-0 transition-colors"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* User Entry Form */}
                  <form onSubmit={handleChatSubmit} className="flex items-center space-x-2 border border-white/10 bg-[#120e2e]/60 p-2 rounded-xl">
                    <div className="flex items-center space-x-1">
                      <button
                        type="button"
                        onClick={handleToggleVoiceMode}
                        title={isRecordingVoice ? "Stop speaking" : "Synthesize microphone voice input"}
                        className={`p-2.5 rounded-lg transition-colors cursor-pointer ${
                          isRecordingVoice 
                            ? "bg-red-500/20 text-red-400 animate-pulse" 
                            : "bg-white/5 text-gray-400 hover:text-white"
                        }`}
                      >
                        {isRecordingVoice ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                      </button>
                    </div>

                    <input
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      placeholder={isRecordingVoice ? "Listening to your voice..." : "Ask standard question based on sources..."}
                      disabled={isChatLoading || isRecordingVoice}
                      className="flex-grow bg-transparent focus:outline-none text-xs text-white placeholder-gray-500 px-2"
                    />

                    <button
                      type="submit"
                      disabled={!userInput.trim() || isChatLoading}
                      className="p-2.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 2: Quizzes View */}
              {activeTab === "quiz" && (
                <div className="flex-1 flex flex-col justify-between min-h-[400px] text-left">
                  {isQuizLoading ? (
                    <div className="flex-1 flex flex-col items-center justify-center space-y-3">
                      <RefreshCw className="h-8 w-8 text-cyan-400 animate-spin" />
                      <span className="text-xs text-cyan-300 font-mono animate-pulse">
                        Analyzing sources & generating Quiz Questions...
                      </span>
                    </div>
                  ) : quizQuestions.length > 0 ? (
                    <div className="space-y-6 flex-1 flex flex-col justify-between">
                      {/* Score Tracker header */}
                      <div className="flex items-center justify-between bg-white/[0.02] p-3 rounded-xl border border-white/5">
                        <span className="text-xs font-mono text-gray-400 uppercase">
                          Question {currentQuizIdx + 1} of {quizQuestions.length}
                        </span>
                        <div className="flex items-center space-x-1.5">
                          <Award className="h-4 w-4 text-purple-400" />
                          <span className="text-xs font-bold text-white font-mono">
                            SCORE: {quizScore} / {quizQuestions.length}
                          </span>
                        </div>
                      </div>

                      {!quizCompleted ? (
                        <div className="space-y-4">
                          <h3 className="text-sm font-bold text-white leading-normal">
                            {quizQuestions[currentQuizIdx].question}
                          </h3>

                          {/* Options Checklist */}
                          <div className="grid grid-cols-1 gap-2.5">
                            {quizQuestions[currentQuizIdx].options.map((optionInput) => {
                              // Extract first letter (e.g. 'A')
                              const optionChar = optionInput.trim().substring(0, 1);
                              const isSelected = selectedAnswer === optionChar;
                              const isCorrect = quizQuestions[currentQuizIdx].correctAnswer.includes(optionChar);
                              const hasChosen = selectedAnswer !== null;

                              let bgStyle = "bg-[#120e2e]/60 border-white/5 hover:border-purple-500/20";
                              if (isSelected) {
                                bgStyle = isCorrect
                                  ? "bg-green-500/10 border-green-500/40 text-green-300"
                                  : "bg-red-500/10 border-red-500/40 text-red-300";
                              } else if (hasChosen && isCorrect) {
                                bgStyle = "bg-green-500/10 border-green-500/40 text-green-200";
                              }

                              return (
                                <button
                                  key={optionInput}
                                  onClick={() => handleSelectQuizAnswer(optionChar)}
                                  disabled={hasChosen}
                                  className={`w-full p-3.5 rounded-xl border text-left text-xs font-medium cursor-pointer transition-colors duration-200 ${bgStyle}`}
                                >
                                  {optionInput}
                                </button>
                              );
                            })}
                          </div>

                          {/* Explanatory notes */}
                          <AnimatePresence>
                            {selectedAnswer !== null && (
                              <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-purple-950/20 border border-purple-500/20 p-3.5 rounded-xl space-y-1.5"
                              >
                                <span className="text-[10px] font-bold font-mono tracking-wider uppercase text-purple-300 block">
                                  Explanation:
                                </span>
                                <p className="text-xs text-gray-300 font-light">
                                  {quizQuestions[currentQuizIdx].explanation}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ) : (
                        <div className="text-center py-10 space-y-6">
                          <div className="relative inline-flex items-center justify-center w-20 h-20 bg-purple-500/10 rounded-full border border-purple-500/20">
                            <Award className="h-10 w-10 text-purple-400" />
                          </div>
                          <div className="space-y-2">
                            <h3 className="text-xl font-bold text-white">Quiz Completed!</h3>
                            <p className="text-sm text-gray-400">
                              You scored <span className="text-purple-300 font-bold font-mono">{quizScore}</span> correct out of <span className="text-white font-bold font-mono">{quizQuestions.length}</span> questions.
                            </p>
                          </div>
                          <button
                            onClick={generateQuiz}
                            className="inline-flex items-center space-x-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 text-white text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            <span>Retake New Quiz</span>
                          </button>
                        </div>
                      )}

                      {/* Control row */}
                      {(!quizCompleted && selectedAnswer !== null) && (
                        <div className="flex justify-end pt-2">
                          <button
                            onClick={handleNextQuizQuestion}
                            className="bg-white/10 hover:bg-white/15 border border-white/10 flex items-center space-x-1 py-2 px-4 rounded-xl text-xs font-semibold cursor-pointer text-white"
                          >
                            <span>{currentQuizIdx === quizQuestions.length - 1 ? "Complete Quiz" : "Next Question"}</span>
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex-grow flex flex-col items-center justify-center space-y-4 py-12">
                      <HelpCircle className="h-10 w-10 text-purple-400" />
                      <div className="space-y-1 text-center">
                        <p className="text-sm text-white font-bold">No active quizzes generated yet</p>
                        <p className="text-xs text-gray-400">Quiz Generator synthesizes multiple-choice questions right from sources.</p>
                      </div>
                      <button
                        onClick={generateQuiz}
                        className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Generate Quiz with AI
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: Flashcards View */}
              {activeTab === "flashcards" && (
                <div className="flex-1 flex flex-col justify-between min-h-[400px] text-left">
                  {isCardsLoading ? (
                    <div className="flex-1 flex flex-col items-center justify-center space-y-3">
                      <RefreshCw className="h-8 w-8 text-cyan-400 animate-spin" />
                      <span className="text-xs text-cyan-300 font-mono animate-pulse">
                        Consulting linked sources & structuring Spaced Flashcards...
                      </span>
                    </div>
                  ) : flashcards.length > 0 ? (
                    <div className="space-y-6 flex-grow flex flex-col justify-between">
                      <div className="flex items-center justify-between text-xs font-mono text-gray-400">
                        <span>Card {currentCardIdx + 1} of {flashcards.length}</span>
                        <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-500/10 px-2 py-0.5 rounded-full uppercase">
                          Click card to flip
                        </span>
                      </div>

                      {/* Animated FLIP CARD container */}
                      <div className="flex justify-center items-center py-6 min-h-[220px]">
                        <motion.div
                          id={`flashcard-card-active`}
                          onClick={() => setIsCardFlipped(!isCardFlipped)}
                          className="relative w-full max-w-[380px] h-[180px] cursor-pointer perspective-1000 group"
                        >
                          {/* Inner rotating frame */}
                          <motion.div
                            animate={{ rotateY: isCardFlipped ? 180 : 0 }}
                            transition={{ duration: 0.6, ease: "easeInOut" }}
                            className="relative w-full h-full transform-style-3d shadow-xl rounded-2xl border border-purple-500/20"
                          >
                            
                            {/* FRONT Side */}
                            <div className="absolute inset-0 w-full h-full backface-hidden bg-[#120e2e]/90 rounded-2xl p-5 flex flex-col items-center justify-center text-center space-y-3">
                              <span className="text-[9px] font-mono tracking-widest text-[#a78bfa] uppercase">
                                Flashcard Question
                              </span>
                              <h4 className="text-sm font-extrabold text-white leading-normal max-w-[90%]">
                                {flashcards[currentCardIdx].front}
                              </h4>
                              <span className="text-[10px] text-gray-500 italic group-hover:text-purple-300 transition-colors pt-2">
                                Tap to reveal answer
                              </span>
                            </div>

                            {/* BACK Side */}
                            <div className="absolute inset-0 w-full h-full backface-hidden bg-[#1b1540]/95 rounded-2xl p-5 flex flex-col items-center justify-center text-center space-y-2 transform rotateY-185">
                              <span className="text-[9px] font-mono tracking-widest text-cyan-400 uppercase">
                                Answer / Concept Explanation
                              </span>
                              <p className="text-xs text-gray-200 max-h-[110px] overflow-y-auto leading-relaxed font-light px-2">
                                {flashcards[currentCardIdx].back}
                              </p>
                              <span className="text-[10px] text-gray-500 pt-1">
                                Tap to rotate back
                              </span>
                            </div>

                          </motion.div>
                        </motion.div>
                      </div>

                      {/* Cards pagination control footer */}
                      <div className="flex justify-between items-center bg-white/[0.02] p-2 rounded-xl">
                        <button
                          onClick={() => {
                            setIsCardFlipped(false);
                            setCurrentCardIdx(prev => (prev > 0 ? prev - 1 : flashcards.length - 1));
                          }}
                          className="py-1.5 px-3 bg-[#120e29] border border-white/5 text-xs font-semibold text-gray-300 hover:text-white rounded-lg cursor-pointer"
                        >
                          Previous
                        </button>
                        <button
                          onClick={generateFlashcards}
                          title="Regenerate from current linked books"
                          className="p-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 hover:text-white rounded-lg cursor-pointer"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setIsCardFlipped(false);
                            setCurrentCardIdx(prev => (prev < flashcards.length - 1 ? prev + 1 : 0));
                          }}
                          className="py-1.5 px-3 bg-[#120e29] border border-white/5 text-xs font-semibold text-gray-300 hover:text-white rounded-lg cursor-pointer"
                        >
                          Next Card
                        </button>
                      </div>

                    </div>
                  ) : (
                    <div className="flex-grow flex flex-col items-center justify-center space-y-4 py-12">
                      <Layers className="h-10 w-10 text-purple-400" />
                      <div className="space-y-1 text-center">
                        <p className="text-sm text-white font-bold">No active spaced flashcards generated</p>
                        <p className="text-xs text-gray-400">Our study engine translates long source paragraphs into key active recall term pairs.</p>
                      </div>
                      <button
                        onClick={generateFlashcards}
                        className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Generate Flashcards with AI
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: Podcasts View */}
              {activeTab === "podcast" && (
                <div className="flex-1 flex flex-col justify-between min-h-[400px] text-left">
                  {isPodcastLoading ? (
                    <div className="flex-1 flex flex-col items-center justify-center space-y-3">
                      <RefreshCw className="h-8 w-8 text-cyan-400 animate-spin" />
                      <span className="text-xs text-cyan-300 font-mono animate-pulse">
                        Drafting lively Conversational Dialogue script overview...
                      </span>
                    </div>
                  ) : podcast ? (
                    <div className="space-y-6 flex-grow flex flex-col justify-between">
                      
                      {/* Audio overview console header */}
                      <div className="bg-[#120e2e]/80 border border-purple-500/20 p-4 rounded-xl flex items-center justify-between">
                        <div className="flex items-center space-x-3 text-left">
                          <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                            podcastPlaying ? "bg-cyan-500/20 border border-cyan-400 bg-opacity-10" : "bg-purple-600 text-white"
                          }`}>
                            <Volume2 className={`h-5 w-5 ${podcastPlaying ? "text-cyan-400 animate-pulse" : "text-white"}`} />
                          </div>
                          <div>
                            <h4 className="text-xs font-black text-white line-clamp-1">{podcast.title}</h4>
                            <p className="text-[10px] text-gray-400 line-clamp-1 italic">{podcast.summary}</p>
                          </div>
                        </div>

                        {/* Play Action button */}
                        <button
                          onClick={() => setPodcastPlaying(!podcastPlaying)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                            podcastPlaying 
                              ? "bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/10" 
                              : "bg-cyan-600 hover:bg-cyan-500 text-white"
                          }`}
                        >
                          {podcastPlaying ? "Pause Overview" : "Listen Overview"}
                        </button>
                      </div>

                      {/* Equalizer animation pane */}
                      {podcastPlaying && (
                        <div className="flex items-center justify-center space-x-1.5 bg-cyan-950/20 border border-cyan-500/10 py-3 rounded-xl">
                          <AudioLines className="h-4 w-4 text-cyan-400 animate-bounce" />
                          <span className="text-[10px] font-mono text-cyan-300 animate-pulse font-semibold uppercase tracking-wider">
                            PLAYING SYNTHESIZED AUDIO PODCAST DISCUSSION
                          </span>
                          <div className="flex items-center space-x-0.5 pl-2">
                            <div className="h-1.5 w-1 bg-cyan-400 animate-pulse" />
                            <div className="h-3 w-1 bg-cyan-400 animate-bounce" />
                            <div className="h-4 w-1 bg-indigo-400 animate-pulse" />
                            <div className="h-2 w-1 bg-purple-400 animate-bounce" />
                          </div>
                        </div>
                      )}

                      {/* Dialogue line display */}
                      <div className="bg-[#120e29]/70 border border-white/5 rounded-2xl p-5 min-h-[160px] flex flex-col justify-center text-left relative overflow-hidden">
                        
                        <div className="absolute top-3 right-3">
                          <span className="text-[8.5px] font-mono tracking-widest bg-purple-950 text-purple-300 border border-purple-500/10 px-2 py-0.5 rounded-full uppercase">
                            Script Line {currentPodcastLineIdx + 1} of {podcast.segments.length}
                          </span>
                        </div>

                        {/* Speaker Bubble display */}
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={currentPodcastLineIdx}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                            className="space-y-4 pt-2"
                          >
                            <div className="flex items-center space-x-2">
                              <span className={`text-[10px] font-mono font-extrabold uppercase py-0.5 px-2.5 rounded-md ${
                                podcast.segments[currentPodcastLineIdx].speaker === "Host Alpha"
                                  ? "bg-purple-600/35 text-purple-300"
                                  : "bg-cyan-500/20 text-cyan-300"
                              }`}>
                                {podcast.segments[currentPodcastLineIdx].speaker}
                              </span>
                              <span className="text-[10.5px] text-gray-500 italic">Academic Co-Host</span>
                            </div>
                            
                            <p className="text-xs sm:text-sm font-light text-white leading-relaxed italic">
                              "{podcast.segments[currentPodcastLineIdx].text}"
                            </p>
                          </motion.div>
                        </AnimatePresence>

                        {/* Automatic dialogue progress line */}
                        {podcastPlaying && (
                          <div className="w-full bg-white/5 h-1.5 absolute bottom-0 left-0">
                            <motion.div 
                              initial={{ width: "0%" }}
                              animate={{ width: "100%" }}
                              transition={{ duration: 5.5, ease: "linear" }}
                              key={currentPodcastLineIdx}
                              className="bg-cyan-400 h-full"
                            />
                          </div>
                        )}

                      </div>

                      {/* Podcast control footer page list */}
                      <div className="flex items-center justify-between text-xs font-mono text-gray-500 bg-white/[0.02] p-2 rounded-xl">
                        <button
                          onClick={() => {
                            setPodcastPlaying(false);
                            setCurrentPodcastLineIdx(prev => (prev > 0 ? prev - 1 : podcast.segments.length - 1));
                          }}
                          className="px-2.5 py-1 hover:text-white"
                        >
                          Back Line
                        </button>
                        <span>
                          {podcastPlaying ? "Autoplay Active" : "Paused"}
                        </span>
                        <button
                          onClick={() => {
                            setPodcastPlaying(false);
                            setCurrentPodcastLineIdx(prev => (prev < podcast.segments.length - 1 ? prev + 1 : 0));
                          }}
                          className="px-2.5 py-1 hover:text-white"
                        >
                          Next Line
                        </button>
                      </div>

                    </div>
                  ) : (
                    <div className="flex-grow flex flex-col items-center justify-center space-y-4 py-12">
                      <AudioLines className="h-10 w-10 text-purple-400" />
                      <div className="space-y-1 text-center">
                        <p className="text-sm text-white font-bold">No 2-Host Podcasts generated</p>
                        <p className="text-xs text-gray-400">Podcast Generator synthesizes heavy documentation files into a lively dialogue audio discussion.</p>
                      </div>
                      <button
                        onClick={generatePodcast}
                        className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Generate Audio Overview
                      </button>
                    </div>
                  )}
                </div>
              )}

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
