import React, { useState } from "react";
import { Sparkles, MapPin, Mail, Phone, Library, GraduationCap, ArrowRight } from "lucide-react";

export default function Footer() {
  const [subbed, setSubbed] = useState(false);
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubbed(true);
    setEmail("");
    setTimeout(() => {
      setSubbed(false);
    }, 4000);
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <footer id="footer" className="bg-[#02000c] border-t border-white/5 pt-20 pb-10 text-left relative overflow-hidden">
      
      {/* Background ambient ring spotlights */}
      <div className="absolute bottom-0 right-[10%] w-[400px] h-[400px] rounded-full bg-purple-500/5 blur-[120px] -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Sitemap Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 pb-16">
          
          {/* Logo Column */}
          <div className="md:col-span-4 flex flex-col space-y-4">
            <div
              className="flex items-center space-x-2 cursor-pointer group"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 p-[1.5px] shadow-lg shadow-purple-500/30">
                <div className="flex items-center justify-center w-full h-full bg-[#0d0a21] rounded-[11.5px]">
                  <GraduationCap className="h-5 w-5 text-purple-400" />
                </div>
                <div className="absolute -top-1 -right-1">
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-white">
                  StudyVerse<span className="text-purple-400">.ai</span>
                </span>
                <span className="text-[10px] text-cyan-400/80 font-mono tracking-widest uppercase">
                  Your Universe of Learning
                </span>
              </div>
            </div>
            
            <p className="text-xs text-gray-400 font-light leading-relaxed max-w-sm">
              StudyVerse AI provides an adaptive multi-modal learning workspace inspired by NotebookLM. Convert heavy PDFs, slides, and documents into interactive quizzes, spaced recall flashcards, step-by-step smart tutors, and 2-host audio overviews.
            </p>

            {/* Platform indicator badge */}
            <div className="flex bg-[#0d0a21] border border-white/5 rounded-xl p-3 items-center space-x-2.5 w-fit">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-[10.5px] font-mono text-gray-400 font-medium tracking-wide">
                All cloud systems active & online (2026)
              </span>
            </div>
          </div>

          {/* Product links */}
          <div className="md:col-span-2 flex flex-col space-y-4">
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-widest">Product</h4>
            <div className="flex flex-col space-y-2 text-xs">
              <button onClick={() => scrollToSection("features")} className="text-gray-400 hover:text-white transition-colors text-left cursor-pointer">
                Tutor Features
              </button>
              <button onClick={() => scrollToSection("demo")} className="text-gray-400 hover:text-white transition-colors text-left cursor-pointer">
                Interactive Sandbox
              </button>
              <button onClick={() => scrollToSection("dashboard")} className="text-gray-400 hover:text-white transition-colors text-left cursor-pointer">
                Student Dashboard
              </button>
              <button onClick={() => scrollToSection("pricing")} className="text-gray-400 hover:text-white transition-colors text-left cursor-pointer">
                Pricing Tiers
              </button>
            </div>
          </div>

          {/* Company links */}
          <div className="md:col-span-2 flex flex-col space-y-4">
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-widest">Company</h4>
            <div className="flex flex-col space-y-2 text-xs">
              <button onClick={() => scrollToSection("testimonials")} className="text-gray-400 hover:text-white transition-colors text-left cursor-pointer">
                About Us
              </button>
              <button className="text-gray-400 hover:text-white transition-colors text-left cursor-default">
                Blog
              </button>
              <button className="text-gray-400 hover:text-white transition-colors text-left cursor-default">
                Contact Academic Ops
              </button>
              <button className="text-gray-400 hover:text-white transition-colors text-left cursor-default">
                Academic Partner Careers
              </button>
            </div>
          </div>

          {/* Legal links */}
          <div className="md:col-span-2 flex flex-col space-y-4">
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-widest">Legal</h4>
            <div className="flex flex-col space-y-2 text-xs">
              <button className="text-gray-400 hover:text-white transition-colors text-left cursor-default">
                Privacy Policy
              </button>
              <button className="text-gray-400 hover:text-white transition-colors text-left cursor-default">
                Terms of Service
              </button>
              <button className="text-gray-400 hover:text-white transition-colors text-left cursor-default">
                Data Encryption Safety
              </button>
            </div>
          </div>

          {/* Contact Submitting Column details */}
          <div className="md:col-span-2 flex flex-col space-y-4">
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-widest">Operational Hubs</h4>
            <div className="flex flex-col space-y-2 text-xs">
              <span className="text-gray-400 flex items-center space-x-1.5 font-light">
                <MapPin className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                <span>Palo Alto, California</span>
              </span>
              <span className="text-gray-400 flex items-center space-x-1.5 font-light">
                <Mail className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                <span>acadops@studyverse.ai</span>
              </span>
              <span className="text-gray-400 flex items-center space-x-1.5 font-light">
                <Phone className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                <span>+1 (650) 843-LLM-00</span>
              </span>
            </div>
          </div>

        </div>

        {/* Bottom copyright list */}
        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-gray-500 font-mono font-medium">
            © 2026 StudyVerse AI Technologies Inc. All Ivy League academic copyrights belong to their respective institutions.
          </p>
          <div className="flex items-center space-x-4 text-xs font-mono text-gray-500">
            <span>Server Version: v3.5.12-pro</span>
            <span>Grounding: Active Google Search</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
