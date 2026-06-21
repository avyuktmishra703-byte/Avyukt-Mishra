import React from "react";
import { 
  GraduationCap, 
  HelpCircle, 
  FileText, 
  CheckSquare, 
  Layers, 
  AudioLines, 
  Search, 
  CalendarDays,
  Sparkles,
  ArrowUpRight
} from "lucide-react";
import { motion } from "motion/react";

export default function Features() {
  const featureList = [
    {
      id: "ai-tutor",
      title: "AI Tutor",
      description: "Learn any subject step by step. Breaks down complex university and high school curricula into custom bite-sized guides styled to your specific cognitive pacing.",
      icon: GraduationCap,
      badge: "Self-Paced",
      color: "from-purple-500 to-indigo-500",
    },
    {
      id: "homework-helper",
      title: "Homework Helper",
      description: "Understand central concepts, not just final answers. Receive detailed underlying derivations, contextual rules, and practice problems to lock in mastery.",
      icon: HelpCircle,
      badge: "Deep Explanainer",
      color: "from-indigo-500 to-blue-500",
    },
    {
      id: "pdf-summarizer",
      title: "PDF Summarizer",
      description: "Drop heavy PDFs, slides, sheets, or DOCX files to get instant structured semantic summaries, searchable terms, and key analytical takeaways.",
      icon: FileText,
      badge: "Speed Reading",
      color: "from-blue-500 to-cyan-500",
    },
    {
      id: "quiz-generator",
      title: "Quiz Generator",
      description: "Create fully customized multiple-choice tests, conceptual questions, and custom exams instantly from your lecture notes or source materials.",
      icon: CheckSquare,
      badge: "Active Testing",
      color: "from-cyan-500 to-emerald-500",
    },
    {
      id: "flashcard-creator",
      title: "Flashcard Creator",
      description: "Automatically turn long paragraphs into active review cards using smart spaced repetition schemas, making conceptual memory absolute.",
      icon: Layers,
      badge: "Smart Card Decks",
      color: "from-emerald-500 to-purple-500",
    },
    {
      id: "podcast-generator",
      title: "Podcast Generator",
      description: "Convert heavy written materials into engaging, structured audio lessons led by curious AI study hosts who review the topics with vivid analogies.",
      icon: AudioLines,
      badge: "Auditory Learning",
      color: "from-purple-500 to-pink-500",
    },
    {
      id: "research-assistant",
      title: "Research Assistant",
      description: "Explore any academic topic with guaranteed reliable information and transparent bibliographic tracing, safe from typical AI hallucinations.",
      icon: Search,
      badge: "No Hallucinations",
      color: "from-pink-500 to-indigo-500",
    },
    {
      id: "study-planner",
      title: "Study Planner",
      description: "Build an adaptive daily study schedule centered around your calendar constraints, upcoming exam dates, and personal learning pace.",
      icon: CalendarDays,
      badge: "Smart Schedules",
      color: "from-indigo-500 to-purple-500",
    },
  ];

  const handleCardClick = () => {
    const demoElement = document.getElementById("demo");
    if (demoElement) {
      demoElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section id="features" className="py-24 relative overflow-hidden bg-[#030014]/60 border-b border-white/5">
      {/* Background ambient radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-purple-900/10 blur-[150px] -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center space-y-4 mb-20">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center space-x-1.5 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border border-purple-500/20 px-3 py-1 rounded-full"
          >
            <Sparkles className="h-3.5 w-3.5 text-purple-400" />
            <span className="text-[10.5px] font-mono font-bold tracking-widest text-[#a78bfa] uppercase">
              STUDY SUITE FEATURES
            </span>
          </motion.div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
            Comprehensive Workspace. <br />
            <span className="bg-gradient-to-r from-purple-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Unlimited Academic Potential.
            </span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-sm sm:text-base">
            Why use ten generic AI tools when StudyVerse combines all critical learning modalities in one gorgeous ecosystem? Tailor-made for the modern, high-achieving learner.
          </p>
        </div>

        {/* Features Bento Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featureList.map((feature, idx) => {
            const IconComponent = feature.icon;
            return (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                onClick={handleCardClick}
                className="group relative h-full glass-panel rounded-2xl p-6 flex flex-col justify-between hover-glow hover:bg-[#07051f]/80 cursor-pointer transform hover:-translate-y-1 transition-all duration-300"
              >
                <div>
                  {/* Icon & Badge row */}
                  <div className="flex items-center justify-between mb-6">
                    <div className={`p-2.5 rounded-xl bg-gradient-to-br ${feature.color} bg-opacity-20 flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-transform`}>
                      <IconComponent className="h-5 w-5 text-white" />
                    </div>
                    <span className="text-[10px] font-mono font-medium text-cyan-400 bg-cyan-950/40 border border-cyan-500/10 px-2 py-0.5 rounded-full">
                      {feature.badge}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-2 text-left">
                    <h3 className="text-lg font-bold text-white group-hover:text-purple-300 transition-colors flex items-center space-x-1">
                      <span>{feature.title}</span>
                    </h3>
                    <p className="text-xs text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors">
                      {feature.description}
                    </p>
                  </div>
                </div>

                {/* Footer Link */}
                <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-cyan-400 group-hover:text-purple-400 transition-colors">
                  <span className="text-[11px] font-semibold tracking-wide uppercase font-mono">
                    Try Segment
                  </span>
                  <ArrowUpRight className="h-4 w-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
