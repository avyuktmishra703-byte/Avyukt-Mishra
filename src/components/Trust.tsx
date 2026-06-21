import React from "react";
import { Users, FileKey, Sparkles, MessageSquareDot } from "lucide-react";
import { motion } from "motion/react";

export default function Trust() {
  const stats = [
    {
      id: "stat-students",
      value: "100K+",
      label: "Active Students",
      desc: "Worldwide learners active from Ivy League to local colleges",
      icon: Users,
      color: "from-purple-500 to-indigo-500",
    },
    {
      id: "stat-answers",
      value: "1M+",
      label: "Questions Answered",
      desc: "Accurate step-by-step responses in STEM, Humanities & Law",
      icon: MessageSquareDot,
      color: "from-indigo-500 to-cyan-500",
    },
    {
      id: "stat-pdfs",
      value: "50K+",
      label: "PDFs Analyzed",
      desc: "Research papers, slides, and heavy textbooks summarized",
      icon: FileKey,
      color: "from-cyan-500 to-purple-500",
    },
  ];

  return (
    <section id="trust-section" className="py-20 relative overflow-hidden bg-[#030014]/40 border-y border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Caption */}
        <div className="text-center space-y-3 mb-16">
          <span className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase">
            Proven Results
          </span>
          <h2 className="text-3xl font-black text-white tracking-tight">
            Trusted by students worldwide
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto text-sm">
            StudyVerse AI acts as a 24/7 hyper-intelligent study partner, transforming grading curves and maximizing study outcomes at premier educational hubs.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {stats.map((stat, idx) => {
            const IconComponent = stat.icon;
            return (
              <motion.div
                key={stat.id}
                id={stat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="relative group p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-purple-500/20 hover:bg-white/[0.04] transition-all duration-300"
              >
                {/* Background active glow item */}
                <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-20 h-20 bg-purple-500/5 group-hover:bg-purple-500/10 rounded-full blur-xl transition-all duration-500" />
                
                <div className="flex flex-col space-y-4 text-center md:text-left items-center md:items-start relative z-10">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} bg-opacity-10 text-white w-fit shadow-md group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent className="h-6 w-6 text-white" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-4xl md:text-5xl font-black font-mono tracking-tight bg-gradient-to-r from-white via-white to-purple-300 bg-clip-text text-transparent">
                      {stat.value}
                    </span>
                    <h3 className="text-lg font-semibold text-white tracking-tight">
                      {stat.label}
                    </h3>
                  </div>
                  <p className="text-sm text-gray-400">
                    {stat.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Academic Hubs list */}
        <div className="mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
          <span className="text-xs font-mono font-semibold tracking-wider text-gray-500 uppercase">
            Widely utilized by students at
          </span>
          <div className="flex flex-wrap justify-center gap-6 md:gap-x-12 opacity-40 hover:opacity-70 transition-opacity duration-300">
            {["Stanford University", "MIT", "UC Berkeley", "Harvard", "Oxford University"].map((hub, idx) => (
              <span
                key={idx}
                className="text-sm font-bold tracking-tight text-white font-serif hover:text-purple-400 transition-colors"
              >
                {hub}
              </span>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
