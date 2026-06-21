import React, { useState, useEffect } from "react";
import { Sparkles, Menu, X, ArrowRight, Library, GraduationCap } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      <nav
        id="main-nav"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-[#030014]/80 backdrop-blur-md border-b border-purple-500/10 py-3 shadow-lg shadow-purple-500/5"
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div
              id="header-logo-container"
              className="flex items-center space-x-2 cursor-pointer group"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 p-[1.5px] shadow-lg shadow-purple-500/30 group-hover:shadow-purple-500/50 transition-all duration-300">
                <div className="flex items-center justify-center w-full h-full bg-[#0d0a21] rounded-x[11.5px]">
                  <GraduationCap className="h-5 w-5 text-purple-400 group-hover:text-cyan-400 transition-colors duration-300" />
                </div>
                <div className="absolute -top-1 -right-1">
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300 animate-pulse" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-white group-hover:text-purple-300 transition-colors duration-300">
                  StudyVerse<span className="text-purple-400">.ai</span>
                </span>
                <span className="text-[10px] text-cyan-400/80 font-mono tracking-widest uppercase">
                  Your Universe of Learning
                </span>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div id="desktop-nav-links" className="hidden md:flex items-center space-x-6">
              {[
                { label: "Features", target: "features" },
                { label: "Sandbox Demo", target: "demo" },
                { label: "Knowledge Universe", target: "knowledge-universe" },
                { label: "Leaderboard", target: "dashboard" },
                { label: "User Praise", target: "testimonials" },
                { label: "Why Free", target: "pricing" },
              ].map((link) => (
                <button
                  key={link.target}
                  onClick={() => scrollToSection(link.target)}
                  className="text-sm font-medium text-gray-300 hover:text-white transition-colors duration-200 cursor-pointer relative group"
                >
                  {link.label}
                  <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-purple-500 transition-all duration-300 group-hover:w-full" />
                </button>
              ))}
            </div>

            {/* CTAs */}
            <div id="nav-cta-buttons" className="hidden md:flex items-center space-x-4">
              <button
                onClick={() => scrollToSection("pricing")}
                className="text-sm font-medium text-gray-300 hover:text-white transition-colors cursor-pointer"
              >
                Sign In
              </button>
              <button
                onClick={() => scrollToSection("demo")}
                className="relative inline-flex items-center justify-center p-0.5 overflow-hidden text-sm font-medium text-white rounded-xl group bg-gradient-to-br from-purple-600 via-indigo-600 to-cyan-500 group-hover:from-purple-600 group-hover:to-cyan-500 hover:text-white focus:ring-4 focus:outline-none focus:ring-purple-800 cursor-pointer"
              >
                <span className="relative px-4 py-2 transition-all ease-in duration-700 bg-gray-950 rounded-[10px] group-hover:bg-opacity-0 flex items-center space-x-1.5">
                  <span>Start Learning Free</span>
                  <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </div>

            {/* Mobile Menu Action */}
            <div className="flex md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-gray-300 hover:text-white focus:outline-none cursor-pointer"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed top-0 inset-x-0 z-40 md:hidden bg-[#0a0521] border-b border-purple-500/20 pt-20 pb-6 px-4 shadow-2xl"
          >
            <div className="flex flex-col space-y-4">
              {[
                { label: "Features", target: "features" },
                { label: "Sandbox Demo", target: "demo" },
                { label: "Knowledge Universe", target: "knowledge-universe" },
                { label: "Leaderboard", target: "dashboard" },
                { label: "User Praise", target: "testimonials" },
                { label: "Why Free", target: "pricing" },
              ].map((link) => (
                <button
                  key={link.target}
                  onClick={() => scrollToSection(link.target)}
                  className="text-left py-2 text-base font-semibold text-gray-300 hover:text-white border-b border-white/5 cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
              <div className="flex items-center justify-between pt-4">
                <button
                  onClick={() => scrollToSection("pricing")}
                  className="font-medium text-gray-300 hover:text-white cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  onClick={() => scrollToSection("demo")}
                  className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 cursor-pointer"
                >
                  <span>Start Free</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
