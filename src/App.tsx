import React from "react";
import { motion } from "motion/react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Trust from "./components/Trust";
import Features from "./components/Features";
import InteractiveDemo from "./components/InteractiveDemo";
import KnowledgeUniverse from "./components/KnowledgeUniverse";
import DashboardPreview from "./components/DashboardPreview";
import Testimonials from "./components/Testimonials";
import Pricing from "./components/Pricing";
import Footer from "./components/Footer";
import ChatbotWidget from "./components/ChatbotWidget";

export default function App() {
  const sectionTransitionProps = {
    initial: { opacity: 0, y: 40 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-100px" },
    transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] }
  };

  return (
    <div id="studyverse-app-root" className="min-h-screen bg-[#030014] text-[#f3f4f6]" style={{ scrollBehavior: "smooth" }}>
      {/* 1. Transparent Floating Header Navigation Bar */}
      <Header />

      {/* 2. Interactive Landing Sections */}
      <main id="studyverse-main-content">
        {/* Hero Banner introducing StudyVerse and features Angled Workspace Panel */}
        <Hero />

        {/* Brand stats listing active students, answers generated, and PDFs analyzed */}
        <motion.div {...sectionTransitionProps}>
          <Trust />
        </motion.div>

        {/* 8 Beautiful Feature Bento Grid cards detailing Study Suite competencies */}
        <motion.div {...sectionTransitionProps}>
          <Features />
        </motion.div>

        {/* Live Active Studio sandbox connecting to LLM models for real study synthesis */}
        <motion.div {...sectionTransitionProps}>
          <InteractiveDemo />
        </motion.div>

        {/* Signature Feature: Knowledge Universe solar planet course constellations mapping */}
        <motion.div {...sectionTransitionProps}>
          <KnowledgeUniverse />
        </motion.div>

        {/* Student Productivity Preview with checkable Goals, Streak Flame, and Achievement Wall */}
        <motion.div {...sectionTransitionProps}>
          <DashboardPreview />
        </motion.div>

        {/* Yale, Stanford, and MIT Student/Educator review panels */}
        <motion.div {...sectionTransitionProps}>
          <Testimonials />
        </motion.div>

        {/* Multi-tiered Free vs Pro Pricing cards equipped with monthly/annual billing cycle state toggles */}
        <motion.div {...sectionTransitionProps}>
          <Pricing />
        </motion.div>
      </main>

      {/* 3. Operational Sitemap and copyright Footer */}
      <Footer />

      {/* 4. Responsive and interactive Glassmism Chatbot Companion Widget */}
      <ChatbotWidget />
    </div>
  );
}
