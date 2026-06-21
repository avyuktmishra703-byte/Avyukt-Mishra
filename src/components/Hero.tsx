import React from "react";
import { Play, Sparkles, BookOpen, GraduationCap, AudioLines, FileText, CheckCircle, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

export default function Hero() {
  const scrollToDemo = () => {
    const demoElement = document.getElementById("demo");
    if (demoElement) {
      demoElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section id="hero-section" className="relative pt-32 pb-24 md:pt-40 md:pb-36 overflow-hidden">
      {/* Background Ambient Orbs */}
      <div className="absolute top-1/4 left-1/4 -translate-y-1/2 -translate-x-1/2 w-[350px] md:w-[600px] h-[350px] md:h-[600px] rounded-full bg-purple-900/20 blur-[80px] md:blur-[140px] ambient-glow-orb-1 -z-10" />
      <div className="absolute top-1/3 right-1/4 -translate-y-1/2 translate-x-1/2 w-[300px] md:w-[500px] h-[300px] md:h-[500px] rounded-full bg-cyan-900/15 blur-[70px] md:blur-[120px] ambient-glow-orb-2 -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Block: Content */}
          <div className="lg:col-span-7 flex flex-col space-y-8 text-left">
            
            {/* Tagline Badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center space-x-2 bg-purple-500/10 border border-purple-500/20 px-3 py-1.5 rounded-full w-fit group"
            >
              <Sparkles className="h-4 w-4 text-purple-400 group-hover:rotate-12 transition-transform duration-300" />
              <span className="text-xs font-mono font-semibold text-purple-200 tracking-wider uppercase">
                STUDYVERSE AI • Inspired by NotebookLM
              </span>
            </motion.div>

            {/* Headline */}
            <div className="space-y-4">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-tight"
              >
                Learn Smarter. <br />
                <span className="bg-gradient-to-r from-purple-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                  Study Faster.
                </span>
              </motion.h1>

              {/* Animated Descriptive Text */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-base sm:text-lg md:text-xl text-gray-300 max-w-xl leading-relaxed font-light"
              >
                AI-powered <span className="text-purple-300 font-normal">tutoring</span>, <span className="text-purple-300 font-normal">notes</span>, <span className="text-indigo-300 font-normal">quizzes</span>, <span className="text-indigo-300 font-normal">flashcards</span>, <span className="text-cyan-300 font-normal">podcasts</span>, and <span className="text-cyan-300 font-normal">research</span> in one unified workspace.
              </motion.p>
            </div>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 pt-2"
            >
              <button
                onClick={scrollToDemo}
                className="flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-semibold py-4 px-8 rounded-xl shadow-xl shadow-purple-500/20 hover:shadow-cyan-500/20 hover:scale-[1.02] transform transition-all duration-300 cursor-pointer text-center"
              >
                <span>Start Learning Free</span>
                <ArrowRight className="h-5 w-5" />
              </button>

              <button
                onClick={scrollToDemo}
                className="flex items-center justify-center space-x-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white font-medium py-4 px-8 rounded-xl backdrop-blur-md transition-all duration-300 hover:scale-[1.02] transform cursor-pointer group"
              >
                <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center group-hover:bg-purple-500/30 transition-colors">
                  <Play className="h-3 w-3 text-purple-400 fill-purple-400 translate-x-[1px]" />
                </div>
                <span>Watch Demo</span>
              </button>
            </motion.div>

            {/* Trust Badging indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="pt-6 grid grid-cols-3 gap-4 border-t border-white/10 max-w-lg"
            >
              {[
                { count: "98.4%", label: "Grade improvement" },
                { count: "10x", label: "Faster reading speed" },
                { count: "24/7", label: "Instant study help" },
              ].map((stat, i) => (
                <div key={i} className="flex flex-col">
                  <span className="text-lg md:text-xl font-bold font-mono text-cyan-400">{stat.count}</span>
                  <span className="text-xs text-gray-400">{stat.label}</span>
                </div>
              ))}
            </motion.div>

          </div>

          {/* Right Block: Futuristic AI Workspace Mockup */}
          <div className="lg:col-span-5 relative mt-8 lg:mt-0 flex justify-center lg:justify-end">
            
            {/* Visual Backlight Ring */}
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-500 opacity-20 blur-2xl animate-pulse" />

            {/* Orbiting Floating AI Elements */}
            <motion.div
              animate={{
                y: [0, -12, 0],
                x: [0, 8, 0]
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="hidden sm:flex absolute -top-10 -left-6 z-20 items-center space-x-2 bg-slate-950/70 border border-purple-500/35 px-4 py-2.5 rounded-full backdrop-blur-xl shadow-lg shadow-purple-950/40"
            >
              <div className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              <Sparkles className="h-3.5 w-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
              <span className="text-[10px] font-bold font-mono tracking-wider text-purple-200">
                AI CONTEXT TUTORS: ACTIVE
              </span>
            </motion.div>

            <motion.div
              animate={{
                y: [0, 15, 0],
                x: [0, -8, 0]
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1
              }}
              className="hidden sm:flex absolute top-1/2 -right-10 z-20 items-center space-x-2.5 bg-slate-950/70 border border-cyan-500/35 px-3.5 py-2 rounded-xl backdrop-blur-xl shadow-lg shadow-cyan-950/40"
            >
              <div className="flex space-x-1">
                <span className="h-1.5 w-1 bg-cyan-400 rounded-full animate-bounce" />
                <span className="h-3.5 w-1 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="h-2 w-1 bg-purple-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
              <span className="text-[10px] font-bold font-mono tracking-wider text-cyan-300">
                SYNTHESIS ENGINE: ONLINE
              </span>
            </motion.div>

            <motion.div
              animate={{
                y: [0, -10, 0],
                x: [0, -6, 0]
              }}
              transition={{
                duration: 7,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 2
              }}
              className="hidden sm:flex absolute -bottom-6 left-12 z-20 items-center space-x-2 bg-slate-950/75 border border-purple-500/30 px-3.5 py-2 rounded-xl backdrop-blur-xl shadow-lg shadow-purple-950/45"
            >
              <GraduationCap className="h-4 w-4 text-purple-400" />
              <span className="text-[9.5px] font-bold font-mono tracking-wider text-gray-300">
                ACTIVE MEMORY NODES: 68KB
              </span>
            </motion.div>

            {/* Interactive Workspace Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative w-full max-w-[480px] glass-panel-heavy rounded-2xl p-4 md:p-6 shadow-2xl border border-purple-500/20 overflow-hidden transform hover:rotate-1 hover:scale-[1.01] transition-all duration-500"
            >
              
              {/* Workspace Header Mimicking NotebookLM */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                    <span className="text-[11px] text-gray-400 font-mono pl-2">studyverse-workspace-v3</span>
                  </div>
                  <h3 className="text-sm font-semibold tracking-tight text-white flex items-center space-x-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-purple-400" />
                    <span>Science of Learning Notebook</span>
                  </h3>
                </div>
                <div className="flex bg-white/5 py-1 px-2.5 rounded-lg border border-white/5">
                  <span className="text-[10px] font-semibold text-cyan-400 font-mono tracking-wider animate-pulse">
                    ● ACTIVE SESSION
                  </span>
                </div>
              </div>

              {/* Mock Sources List */}
              <div className="space-y-2.5 mb-5">
                <span className="text-[9.5px] font-mono tracking-widest text-[#a78bfa] uppercase block">
                  Sources (Selected active context)
                </span>
                
                <div className="bg-purple-500/5 hover:bg-purple-500/10 border border-purple-500/10 hover:border-purple-500/25 p-2 rounded-xl flex items-center justify-between transition-colors">
                  <div className="flex items-center space-x-2">
                    <div className="h-7 w-7 rounded-lg bg-red-500/20 flex items-center justify-center">
                      <FileText className="h-4 w-4 text-red-400" />
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-xs font-medium text-white max-w-[190px] truncate">
                        Brain-Mind-and-School.pdf
                      </span>
                      <span className="text-[10px] text-gray-400">12.4 MB • 18 notes linked</span>
                    </div>
                  </div>
                  <CheckCircle className="h-4 w-4 text-purple-400 fill-purple-950/40" />
                </div>

                <div className="bg-indigo-500/5 hover:bg-indigo-500/10 border border-indigo-500/10 hover:border-indigo-500/25 p-2 rounded-xl flex items-center justify-between transition-colors">
                  <div className="flex items-center space-x-2">
                    <div className="h-7 w-7 rounded-lg bg-blue-500/20 flex items-center justify-center">
                      <FileText className="h-4 w-4 text-blue-400" />
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-xs font-medium text-white max-w-[190px] truncate">
                        Cognitive-Load-Theory.pdf
                      </span>
                      <span className="text-[10px] text-gray-400">345 KB • 9 notes linked</span>
                    </div>
                  </div>
                  <CheckCircle className="h-4 w-4 text-purple-400 fill-purple-950/40" />
                </div>
              </div>

              {/* Floating Widgets inside Hero Mockup */}
              <div className="grid grid-cols-2 gap-3.5 mt-2.5">
                
                {/* Simulated Audio Overview Widget */}
                <div className="bg-[#120e29] border border-cyan-500/20 p-3 rounded-xl flex flex-col space-y-2 text-left relative group hover:border-cyan-400/40 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-cyan-300 font-semibold uppercase tracking-wider">
                      Audio Overview
                    </span>
                    <AudioLines className="h-3.5 w-3.5 text-cyan-400 animate-bounce" />
                  </div>
                  <span className="text-[11px] text-gray-300 leading-tight">
                    Study material converted to dynamic expert dialogue.
                  </span>
                  
                  {/* Music/Audio Pulses */}
                  <div className="flex items-center space-x-1 pt-1">
                    <div className="h-2 w-1.5 bg-cyan-400 rounded-full animate-[pulse_1s_infinite_100ms]" />
                    <div className="h-4 w-1.5 bg-cyan-400 rounded-full animate-[pulse_1.2s_infinite_300ms]" />
                    <div className="h-5 w-1.5 bg-gradient-to-t from-cyan-400 to-purple-400 rounded-full animate-[pulse_0.8s_infinite]" />
                    <div className="h-3 w-1.5 bg-purple-400 rounded-full animate-[pulse_1.1s_infinite_200ms]" />
                    <div className="h-1.5 w-1.5 bg-purple-400 rounded-full animate-[pulse_1s_infinite_400ms]" />
                    <span className="text-[8.5px] text-cyan-300 font-mono pl-1 animate-pulse">01:45 / 30:00</span>
                  </div>
                </div>

                {/* Simulated Quiz Mode Widget */}
                <div className="bg-[#120e29] border border-purple-500/20 p-3 rounded-xl flex flex-col space-y-2 text-left hover:border-purple-400/40 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-purple-300 font-semibold uppercase tracking-wider">
                      Interactive Quiz
                    </span>
                    <span className="text-[9px] font-mono font-semibold bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded-full">
                      Gen 3.5
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-white line-clamp-2 leading-snug">
                    Which memory pathway holds highest capacity?
                  </span>
                  <div className="space-y-1 pt-0.5">
                    <div className="w-full bg-purple-950/50 border border-purple-500/15 py-0.5 px-2 rounded-md flex items-center justify-between">
                      <span className="text-[9.5px] text-purple-300">A) Working Memory</span>
                      <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                    </div>
                    <div className="w-full bg-[#1b1540] border border-cyan-500/30 py-0.5 px-2 rounded-md flex items-center justify-between">
                      <span className="text-[9.5px] text-cyan-300">B) Long-term Memory</span>
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    </div>
                  </div>
                </div>

              </div>

              {/* Chat Command Input Bar */}
              <div className="mt-4 bg-white/5 border border-white/10 rounded-xl p-2.5 flex items-center justify-between">
                <span className="text-xs text-gray-400">Ask StudyVerse about your sources...</span>
                <div className="w-6 h-6 rounded-lg bg-gradient-to-r from-purple-500 to-cyan-500 flex items-center justify-center cursor-pointer">
                  <Sparkles className="h-3 w-3 text-white" />
                </div>
              </div>

            </motion.div>

          </div>

        </div>
      </div>
    </section>
  );
}
