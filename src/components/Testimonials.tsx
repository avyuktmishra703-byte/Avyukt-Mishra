import React from "react";
import { Star, GraduationCap, Quote } from "lucide-react";
import { motion } from "motion/react";
import { Testimonial } from "../types";

export default function Testimonials() {
  const reviews: Testimonial[] = [
    {
      id: "rev-1",
      name: "Sarah Jenkins",
      role: "Molecular Biology Undergrad",
      institution: "Stanford University",
      quote: "StudyVerse completely reformatted how I approach heavy medical research. Converting 40-page PDFs into a 5-minute dynamic AI Podcast makes auditing new papers feel like a stroll in the park. Traditional passive studying feels prehistoric now.",
      avatarUrl: "S",
      stars: 5,
    },
    {
      id: "rev-2",
      name: "Marcus Chen",
      role: "L1 Law Candidate",
      institution: "Yale Law School",
      quote: "The PDF Summarizer and Quiz Generator saved my grades during constitutional law finals. Synthesizing 50 custom quiz queries and interactive flashcards from my lecture briefs in ten seconds is like having a private Ivy League tutor on speed dial.",
      avatarUrl: "M",
      stars: 5,
    },
    {
      id: "rev-3",
      name: "Dr. Elena Rostova",
      role: "Adjunct Professor of Physics",
      institution: "MIT (Office of Learning)",
      quote: "I explicitly direct my engineering undergraduates to StudyVerse. Their AI Tutor focuses entirely on step-by-step conceptual logic, guiding users to derive formulations rather than just feeding them quick answers. It builds genuine mathematical schema.",
      avatarUrl: "E",
      stars: 5,
    },
  ];

  return (
    <section id="testimonials" className="py-24 relative overflow-hidden bg-[#030014]/40 border-b border-white/5">
      {/* Ambience glow spot */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-indigo-500/5 blur-[120px] -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Caption Header */}
        <div className="text-center space-y-4 mb-20">
          <span className="text-xs font-mono font-bold tracking-widest text-[#a78bfa] uppercase">
            USER TESTIMONIALS
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Academic Praise Worldwide
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-sm">
            Discover how students, medical doctoral researchers, and premium STEM educators use StudyVerse AI to break complexity and raise the bar of study productivity.
          </p>
        </div>

        {/* Testimonials grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {reviews.map((rev, idx) => (
            <motion.div
              key={rev.id}
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="group relative flex flex-col justify-between p-6 md:p-8 rounded-2xl glass-panel hover-glow hover:bg-[#07051f]/80 transition-all duration-300 transform hover:-translate-y-1 text-left"
            >
              
              {/* Card Quote icon backlight */}
              <div className="absolute top-6 right-6 text-purple-500/10 group-hover:text-purple-500/20 transition-colors">
                <Quote className="h-10 w-10 rotate-180" />
              </div>

              <div className="space-y-6">
                
                {/* Visual Stars */}
                <div className="flex items-center space-x-1">
                  {[...Array(rev.stars)].map((_, sIdx) => (
                    <Star key={sIdx} className="h-4 w-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>

                {/* Actual quote statement */}
                <p className="text-[13.5px] font-light text-gray-300 leading-relaxed italic relative z-10">
                  "{rev.quote}"
                </p>

              </div>

              {/* Profile card footer row */}
              <div className="mt-8 pt-6 border-t border-white/5 flex items-center space-x-3.5">
                
                {/* Round letters initials avatar */}
                <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 p-[1px] shrink-0">
                  <div className="h-full w-full bg-[#0d0a21] rounded-[11px] flex items-center justify-center font-mono font-bold text-white text-sm">
                    {rev.avatarUrl}
                  </div>
                </div>

                <div className="text-left space-y-0.5">
                  <h4 className="text-xs font-black text-white">{rev.name}</h4>
                  <p className="text-[10px] text-purple-300 truncate max-w-[170px]">{rev.role}</p>
                  <p className="text-[10px] text-gray-400 flex items-center space-x-1">
                    <GraduationCap className="h-3.5 w-3.5 text-cyan-400" />
                    <span>{rev.institution}</span>
                  </p>
                </div>

              </div>

            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
