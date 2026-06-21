import React from "react";
import { 
  Check, 
  Heart, 
  Sparkles, 
  ShieldAlert, 
  Compass, 
  Users, 
  BookOpen, 
  Globe2, 
  Zap,
  GraduationCap
} from "lucide-react";
import { motion } from "motion/react";

export default function Pricing() {
  const freeFeaturesList = [
    { title: "AI Tutor", desc: "Learn any subject step-by-step with high accuracy" },
    { title: "Homework Helper", desc: "Understand core underlying logic, not just answers" },
    { title: "PDF Summarizer", desc: "Instantly analyze textbooks, slides and papers" },
    { title: "Quiz Generator", desc: "Convert lecture briefs and articles into customized tests" },
    { title: "Flashcard Creator", desc: "Generate active spaced repetition recall decks" },
    { title: "Podcast Generator", desc: "Synthesize written study materials into 2-host audio overviews" },
    { title: "Research Assistant", desc: "Extract bulletproof concepts with zero hallucinations" },
    { title: "Essay Writer", desc: "Brainstorm structure, outlines and vocabulary" },
    { title: "Mind Map Generator", desc: "Graph notes semantically to grasp connected themes" },
    { title: "Study Planner", desc: "Build customized, flexible calendar learning pathways" },
    { title: "Knowledge Hub", desc: "Save unlimited source directories in your online workspace" },
    { title: "AI Agents", desc: "Consult Professor Nova, Coach Max, or Dr. Atlas" },
    { title: "Progress Tracking", desc: "Examine study stats, daily goals, and point multipliers" },
    { title: "Exam Preparation", desc: "Formulate mock midterms customized to your syllabus" },
    { title: "Voice Chat Support", desc: "Dictate queries and listen to auditory tutor speech" },
    { title: "Image Analysis", desc: "Upload logic diagrams, whiteboard mockups and charts" },
    { title: "File Uploads", desc: "Analyze PDF, TXT, DOCX, and web articles seamlessly" }
  ];

  const handleScrollToDemo = () => {
    const demoElement = document.getElementById("demo");
    if (demoElement) {
      demoElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section id="pricing" className="py-24 relative overflow-hidden bg-[#030014]/70 border-b border-white/5">
      
      {/* Background ambient gradient highlights */}
      <div className="absolute top-[15%] right-[-5%] w-[550px] h-[550px] rounded-full bg-[#7c3aed]/5 blur-[130px] -z-10 pointer-events-none" />
      <div className="absolute bottom-[10%] left-[-10%] w-[550px] h-[550px] rounded-full bg-[#06b6d4]/5 blur-[130px] -z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Caption Centered Header */}
        <div className="text-center space-y-4 mb-20 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center space-x-1.5 bg-[#7c3aed]/10 border border-[#7c3aed]/20 px-3 py-1 rounded-full"
          >
            <Heart className="h-3.5 w-3.5 text-purple-400 fill-purple-400/20" />
            <span className="text-[10px] font-mono font-bold tracking-widest text-[#a78bfa] uppercase">
              OUR UNCOMPROMISING PROMISE
            </span>
          </motion.div>
          
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
            Why StudyVerse AI is <br />
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
              Completely Free. Zero Paywalls.
            </span>
          </h2>
          
          <p className="text-gray-400 text-sm sm:text-base font-light leading-relaxed">
            We believe that every student on Earth deserves access to elite, state-of-the-art interactive study tools—regardless of their financial background. Education is a fundamental human right, not a subscription tier.
          </p>
        </div>

        {/* Outer Free Framework Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-6xl mx-auto">
          
          {/* LEFT PANEL: Core Philosophy, Promises and CTA (lg:col-span-5) */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            
            {/* 1. Core Promise Card */}
            <div className="glass-panel p-6 sm:p-8 rounded-3xl text-left bg-gradient-to-b from-[#0e0a2d] to-[#040114]/90 border border-purple-500/10 hover:border-purple-500/20 transition-all duration-350">
              <span className="text-[10px] font-mono font-bold text-purple-400 tracking-wider uppercase block mb-2">
                MISSION STATEMENT
              </span>
              <h3 className="text-xl font-bold text-white mb-3 flex items-center space-x-2">
                <GraduationCap className="h-5 w-5 text-purple-400" />
                <span>Our Promise</span>
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed font-light mb-6">
                No subscription models, no surprise fees, and no "Upgrade to Premium to read 3 more pages" popups. You get unlimited file uploads, high-tier processing engines, and deep spaced repetition study cycles completely free.
              </p>

              {/* Free Pledge Rows */}
              <div className="space-y-3 pt-6 border-t border-white/5">
                {[
                  { label: "No Subscriptions", desc: "No recurring billing, forever free." },
                  { label: "No Hidden Paywalls", desc: "Every tool is unlocked on registration." },
                  { label: "No Locked Features", desc: "Full power of Gemini engines with zero limits." }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start space-x-3 text-left">
                    <div className="h-5 w-5 bg-purple-950/40 border border-purple-500/30 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="h-3.5 w-3.5 text-purple-400 stroke-[3px]" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white font-mono">{item.label}</h4>
                      <p className="text-[10.5px] text-gray-500 font-light">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Global Mission Block */}
            <div className="glass-panel p-6 rounded-2xl text-left bg-cyan-950/10 border border-cyan-500/10 flex items-start space-x-4">
              <Compass className="h-10 w-10 text-cyan-400 shrink-0 bg-cyan-950/40 p-2 rounded-xl border border-cyan-500/20 animate-pulse" />
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold font-mono tracking-widest text-cyan-400 uppercase">
                  Global Mission
                </h4>
                <blockquote className="text-xs text-gray-200 font-medium italic leading-relaxed">
                  "To make world-class AI education accessible to every student on Earth."
                </blockquote>
              </div>
            </div>

            {/* 3. Community call-to-action */}
            <div className="glass-panel p-6 rounded-2xl text-left border border-white/5 bg-[#0a0521]">
              <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                <Users className="h-4 w-4 text-pink-400" />
                <span>Join StudyVerse Community</span>
              </h4>
              <p className="text-[11px] text-gray-400 leading-normal mb-4 font-light">
                StudyVerse is an open project where thousands of international students and teachers write shared notes, host virtual study rooms, and revise concepts together.
              </p>
              
              <button
                onClick={handleScrollToDemo}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:opacity-95 text-white font-extrabold text-xs tracking-wider uppercase shadow-lg shadow-purple-500/20 hover:scale-[1.01] transition-all cursor-pointer text-center"
              >
                Access Interactive Sandbox
              </button>
            </div>

          </div>

          {/* RIGHT PANEL: Features Matrix Checklist (lg:col-span-7) */}
          <div className="lg:col-span-7 bg-[#0a0624]/60 backdrop-blur-xl border border-purple-500/10 p-6 sm:p-8 rounded-3xl text-left">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <div className="flex items-center space-x-2">
                  <Sparkles className="h-4.5 w-4.5 text-cyan-400" />
                  <h3 className="text-base font-black text-white">
                    What You Get For Free
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-cyan-400 border border-cyan-500/25 px-2 py-0.5 rounded-full uppercase font-bold">
                  100% Unlocked
                </span>
              </div>

              <p className="text-xs text-gray-400 leading-normal font-light">
                Every component is packed with state-of-the-art parameters, delivering accurate answers, deep recall flashcards, interactive maps, and visual constellation trackers entirely free.
              </p>

              {/* Interactive Features Checklist Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 max-h-[480px] overflow-y-auto pr-2 scrollbar-thin">
                {freeFeaturesList.map((item, idx) => (
                  <div 
                    key={idx}
                    className="p-3 rounded-xl bg-white/[0.01] hover:bg-white/[0.04] border border-white/5 hover:border-cyan-500/10 transition-colors flex items-start space-x-2.5 text-left"
                  >
                    <div className="h-4.5 w-4.5 rounded-full bg-cyan-950/50 border border-cyan-500/25 flex items-center justify-center shrink-0 mt-0.5 text-cyan-400">
                      <Check className="h-3 w-3 stroke-[3px]" />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-black text-white">{item.title}</h4>
                      <p className="text-[10px] text-gray-400 font-light leading-snug">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Tagline section */}
            <div className="mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono">
              <span className="text-[#a78bfa] font-extrabold flex items-center gap-1">
                <Globe2 className="h-3.5 w-3.5 text-cyan-400" />
                <span>Education should be unlimited.</span>
              </span>
              <span className="text-cyan-400 font-black tracking-widest uppercase">
                Learning should be free.
              </span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
