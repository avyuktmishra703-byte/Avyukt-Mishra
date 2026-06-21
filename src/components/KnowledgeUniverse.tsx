import React, { useState } from "react";
import { 
  Orbit, 
  Map, 
  Lock, 
  CheckCircle2, 
  AlertTriangle, 
  CircleDot, 
  Bot, 
  Flame, 
  Sparkles, 
  Crown, 
  Volume2, 
  TrendingUp, 
  Sword, 
  Zap, 
  Dices,
  BookOpen,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Planet {
  id: string;
  name: string;
  tagline: string;
  color: string;
  accent: string;
  lightGlow: string;
  icon: string;
  unlockedAtXp: number;
  cities: {
    name: string;
    status: "completed" | "learning" | "locked" | "warning";
    quest: string;
    xpReward: number;
    bossName: string;
    difficulty: string;
    explanation: string;
  }[];
}

export default function KnowledgeUniverse() {
  const planets: Planet[] = [
    {
      id: "math",
      name: "Math Planet",
      tagline: "Explore the laws of numbers and geometry",
      color: "from-purple-600 via-indigo-600 to-indigo-700",
      accent: "text-purple-400 border-purple-500/30 bg-purple-950/20",
      lightGlow: "bg-purple-500/10",
      icon: "📐",
      unlockedAtXp: 0,
      cities: [
        { name: "Fractions", status: "completed", quest: "Master common denominators", xpReward: 100, bossName: "Rational Hydra", difficulty: "Easy", explanation: "You have achieved full conceptual mastery! Spaced recall scheduled in 5 days." },
        { name: "Decimals", status: "completed", quest: "Decimal long division algorithms", xpReward: 150, bossName: "Float Behemoth", difficulty: "Medium", explanation: "Decimal points are aligned correctly. You are doing fantastic!" },
        { name: "Ratios & Rates", status: "warning", quest: "Derive unitary rates under overload", xpReward: 200, bossName: "The Ratio Core", difficulty: "Hard", explanation: "Knowledge Gap: You understand fractions but study logs show you are struggling with decimal multiplication rates." },
        { name: "Percentages", status: "locked", quest: "Unlock after Ratios quest", xpReward: 300, bossName: "Percent Master", difficulty: "Boss", explanation: "Defeat \"The Ratio Core\" to unlock the Percentages City and master conversion concepts." }
      ]
    },
    {
      id: "scitech",
      name: "SciTech Planet",
      tagline: "Uncover quantum mechanics, biology, and chemistry",
      color: "from-cyan-600 via-teal-600 to-emerald-700",
      accent: "text-cyan-400 border-cyan-500/30 bg-cyan-950/20",
      lightGlow: "bg-cyan-500/10",
      icon: "🧬",
      unlockedAtXp: 150,
      cities: [
        { name: "Molecular Biology", status: "completed", quest: "Synthesize transcriptosomes", xpReward: 150, bossName: "Ribosome Master", difficulty: "Medium", explanation: "Gene splicing matches Stanford standard limits. Concepts complete." },
        { name: "Quantum Physics", status: "learning", quest: "Reconstruct Schrodinger equations", xpReward: 250, bossName: "Planck Guardian", difficulty: "Hard", explanation: "Current focus. You understand basic states, but struggle with wave function derivations." },
        { name: "AI Philosophy", status: "locked", quest: "Explore Neural Nets vs Human mind", xpReward: 350, bossName: "The Turing Oracle", difficulty: "Expert", explanation: "Locked until active study milestones are reached." }
      ]
    },
    {
      id: "humanities",
      name: "History and Arena Planet",
      tagline: "Venture through ancient civilizations & logic arenas",
      color: "from-amber-600 via-rose-600 to-pink-700",
      accent: "text-rose-400 border-rose-500/30 bg-rose-950/20",
      lightGlow: "bg-rose-500/10",
      icon: "🏛️",
      unlockedAtXp: 300,
      cities: [
        { name: "Roman History", status: "completed", quest: "Analyze Julius Caesar's campaigns", xpReward: 120, bossName: "Senate Overlord", difficulty: "Easy", explanation: "Senate structure understood. 100% on historical timelines!" },
        { name: "AI Debate Arena", status: "learning", quest: "Argue \"Was the Industrial Revolution good?\"", xpReward: 300, bossName: "The Logical Judge", difficulty: "Boss", explanation: "Engage in critical debate against Pro/Con bots. Refine logical consistency." },
        { name: "Homework Recon", status: "locked", quest: "Rebuild standard literature syllabi", xpReward: 400, bossName: "Socrates Ghost", difficulty: "Elite", explanation: "Unlock at Level 5 to reverse-engineer teacher lectures." }
      ]
    }
  ];

  // Selected state
  const [selectedPlanet, setSelectedPlanet] = useState<Planet>(planets[0]);
  const [selectedCityIdx, setSelectedCityIdx] = useState<number>(2); // Default to Ratios (warning item)
  
  // RPG State Mock
  const [userXp, setUserXp] = useState(180);
  const [userLevel, setUserLevel] = useState(3);
  const [isSimulatingQuest, setIsSimulatingQuest] = useState(false);
  const [questResult, setQuestResult] = useState<string | null>(null);

  const handleSelectPlanet = (planet: Planet) => {
    setSelectedPlanet(planet);
    setSelectedCityIdx(0);
    setQuestResult(null);
  };

  const handleEmbarkQuest = (city: any) => {
    if (city.status === "locked") return;
    setIsSimulatingQuest(true);
    setQuestResult(null);

    setTimeout(() => {
      setIsSimulatingQuest(false);
      // Earn XP simulation
      setUserXp(prev => {
        const nextXp = prev + 35;
        if (nextXp >= userLevel * 100) {
          setUserLevel(lvl => lvl + 1);
        }
        return nextXp;
      });
      setQuestResult(`🚀 QUEST ACCOMPLISHED! You battled the "${city.bossName}" using our AI step-by-step Socratic shield and gained +35 XP study tokens!`);
    }, 2000);
  };

  const currentCity = selectedPlanet.cities[selectedCityIdx] || selectedPlanet.cities[0];

  return (
    <section id="knowledge-universe" className="py-24 relative overflow-hidden bg-[#02000d]/90 border-b border-white/5 text-left">
      
      {/* Background starmap visual */}
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none opacity-60" />
      
      {/* Ambient glowing spotlight background orbs */}
      <div className="absolute top-[10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-purple-600/5 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-cyan-600/5 blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Caption */}
        <div className="text-center space-y-4 mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center space-x-1.5 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border border-purple-500/20 px-3 py-1 rounded-full"
          >
            <Orbit className="h-4 w-4 text-purple-400" />
            <span className="text-xs font-mono font-bold tracking-widest text-purple-300 uppercase">
              SIGNATURE PREVIEW SYSTEM
            </span>
          </motion.div>
          
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
            Explore Your <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">Knowledge Universe</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-sm sm:text-base font-light">
            Don't study passively on dry lists. Enter a galactic 3D universe where subjects are planets, topics are cities, lessons are exploratory quests, and quizzes are boss battle events.
          </p>
        </div>

        {/* Global RPG Scorebar */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 sm:p-6 mb-10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 max-w-5xl mx-auto backdrop-blur-md">
          
          {/* Level banner */}
          <div className="flex items-center space-x-4">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-purple-500 via-pink-500 to-cyan-500 p-[1.5px] flex items-center justify-center shadow-lg shadow-purple-500/20 shrink-0">
              <div className="h-full w-full bg-[#0d0a21] rounded-[10.5px] flex flex-col items-center justify-center font-mono font-black text-white leading-none">
                <span className="text-[10px] text-purple-400 block font-bold uppercase">LVL</span>
                <span className="text-xl font-bold">{userLevel}</span>
              </div>
            </div>
            
            <div className="text-left space-y-1">
              <div className="flex items-center space-x-2">
                <h4 className="text-sm font-black text-white">Galaxy Class Cosmic Cadet</h4>
                <Crown className="h-4 w-4 text-amber-400" />
              </div>
              <p className="text-xs text-gray-400">
                Study Streak: <span className="text-red-400 font-extrabold font-mono hover:animate-ping">12 Days 🔥</span> • Total Study Points Gained: <span className="text-white font-mono font-bold">{userXp} XP</span>
              </p>
            </div>
          </div>

          {/* Level Progress indicator bar */}
          <div className="flex-1 max-w-md text-left space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-gray-400">Next Level Milestone: {userLevel * 100} XP</span>
              <span className="text-cyan-400 font-bold">{Math.round((userXp / (userLevel * 100)) * 100)}%</span>
            </div>
            <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden border border-white/5">
              <motion.div 
                animate={{ width: `${(userXp / (userLevel * 100)) * 100}%` }}
                className="bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-400 h-full rounded-full"
              />
            </div>
          </div>

          {/* Free status label tag */}
          <div className="bg-purple-950/20 border border-purple-500/15 p-2 px-4 rounded-xl flex items-center space-x-2 shrink-0 md:text-right">
            <Zap className="h-4 w-4 text-purple-400 animate-pulse shrink-0" />
            <div className="text-left">
              <span className="text-[10px] font-mono text-purple-300 font-extrabold block uppercase leading-none">RPG SUBSYSTEM</span>
              <span className="text-[11px] font-bold text-white">100% FREE MODULE</span>
            </div>
          </div>

        </div>

        {/* Constellation Grid Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch max-w-6xl mx-auto">
          
          {/* LEFT 5 columns: Planet Selection Orbit list */}
          <div className="lg:col-span-5 bg-[#0a0624]/60 backdrop-blur-xl border border-purple-500/10 p-5 sm:p-6 rounded-3xl flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center space-x-2 pb-2 border-b border-white/5">
                <Map className="h-4 w-4 text-purple-400" />
                <h3 className="text-sm font-extrabold text-white uppercase font-mono tracking-wider">
                  Cosmic Course System Map
                </h3>
              </div>

              {/* Solar Map UI visualizer */}
              <div className="space-y-3.5">
                {planets.map((planet) => {
                  const isCurPlanet = selectedPlanet.id === planet.id;
                  const isLocked = planet.unlockedAtXp > userXp;
                  return (
                    <div
                      key={planet.id}
                      onClick={() => !isLocked && handleSelectPlanet(planet)}
                      className={`group relative p-4 rounded-2xl border transition-all duration-300 cursor-pointer ${
                        isLocked 
                          ? "opacity-[0.45] border-white/5 bg-black/40 cursor-not-allowed"
                          : isCurPlanet
                            ? `bg-gradient-to-r ${planet.color} border-transparent text-white shadow-xl shadow-purple-500/10`
                            : "bg-white/[0.01] border-white/5 hover:border-white/15"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3.5 text-left">
                          {/* Planetary sphere thumbnail */}
                          <div className={`h-11 w-11 rounded-full flex items-center justify-center text-xl relative shrink-0 overflow-hidden ${
                            isCurPlanet ? "bg-white/10" : "bg-white/5 scale-95 group-hover:scale-100"
                          } transition-all duration-500`}>
                            <span>{planet.icon}</span>
                            {/* Orbital path light ring */}
                            <div className="absolute inset-0 rounded-full border border-white/10 animate-spin" />
                          </div>

                          <div>
                            <h4 className="text-sm font-black text-white flex items-center space-x-1.5 font-sans">
                              <span>{planet.name}</span>
                              {isLocked && <Lock className="h-3 w-3 text-gray-500 shrink-0" />}
                            </h4>
                            <p className={`text-[11px] ${isCurPlanet ? "text-purple-100" : "text-gray-400"} line-clamp-1`}>
                              {planet.tagline}
                            </p>
                          </div>
                        </div>

                        {/* Status elements */}
                        <div className="text-right flex flex-col items-end">
                          {isLocked ? (
                            <span className="text-[9px] font-mono font-bold text-gray-500 block">
                              UNLOCK AT {planet.unlockedAtXp} XP 
                            </span>
                          ) : (
                            <span className={`text-[9px] font-mono font-bold uppercase rounded-md px-1.5 py-0.5 ${
                              isCurPlanet ? "bg-white/20 text-white" : "bg-purple-950/40 text-purple-300"
                            }`}>
                              ACTIVE
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RPG Guidebox info */}
            <div className="pt-6 border-t border-white/5 mt-6 space-y-3">
              <span className="text-[10px] font-mono text-purple-400 font-bold block uppercase">
                🌌 KNOWLEDGE UNIVERSE LAW
              </span>
              <p className="text-xs text-gray-400 leading-normal font-light">
                Every task, quiz, and chat interaction on StudyVerse translates into XP points. Master the Ratios & Rates city on Math Planet to gain sufficient levels and instantly unlock SciTech and more advanced regions.
              </p>
            </div>
          </div>

          {/* RIGHT 7 columns: Cities list and selected Planet active workspace detail panel */}
          <div className="lg:col-span-7 bg-[#0a0624]/60 backdrop-blur-xl border border-purple-500/10 p-5 sm:p-6 rounded-3xl flex flex-col justify-between">
            <div className="space-y-6">
              
              {/* Row header details */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
                <div className="text-left space-y-1">
                  <span className={`text-[10px] font-mono font-extrabold uppercase border px-2 py-0.5 rounded-lg ${selectedPlanet.accent}`}>
                    CURRENT WORLD
                  </span>
                  <h3 className="text-xl font-black text-white">{selectedPlanet.name}</h3>
                </div>
                
                {/* Cities micro map */}
                <div className="flex items-center space-x-1 bg-[#120e2e] p-1 rounded-xl border border-white/5">
                  {selectedPlanet.cities.map((city, cIdx) => (
                    <button
                      key={city.name}
                      onClick={() => {
                        setSelectedCityIdx(cIdx);
                        setQuestResult(null);
                      }}
                      className={`text-[10.5px] px-2.5 py-1.5 rounded-lg font-bold font-sans cursor-pointer transition-colors ${
                        selectedCityIdx === cIdx 
                          ? "bg-purple-600 text-white" 
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      {city.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected City details display */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                
                {/* Left side detail elements: Info & Quests */}
                <div className="md:col-span-7 space-y-4 text-left">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-mono text-cyan-400 tracking-wider font-extrabold uppercase block">
                        CITY/TOPIC TARGET:
                      </span>
                      {currentCity.status === "completed" && <span className="bg-emerald-950/30 text-emerald-400 border border-emerald-500/10 px-1.5 py-0.5 rounded text-[8px] font-bold">COMPLETED ✓</span>}
                      {currentCity.status === "warning" && <span className="bg-amber-950/30 text-amber-400 border border-amber-500/10 px-1.5 py-0.5 rounded text-[8px] font-bold">WARNING ⚠️</span>}
                      {currentCity.status === "learning" && <span className="bg-cyan-950/30 text-cyan-400 border border-cyan-500/10 px-1.5 py-0.5 rounded text-[8px] font-bold">LEARNING</span>}
                      {currentCity.status === "locked" && <span className="bg-gray-950 text-gray-500 border border-white/5 px-1.5 py-0.5 rounded text-[8px] font-bold">LOCKED 🔒</span>}
                    </div>
                    <h4 className="text-xl font-black text-white">{currentCity.name}</h4>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed font-light">
                    {currentCity.explanation}
                  </p>

                  {/* Quest objectives box */}
                  <div className="p-3 bg-white/[0.01] border border-white/5 rounded-xl space-y-1.5">
                    <span className="text-[9px] font-mono font-bold text-gray-500 uppercase block">Active Quest Objective:</span>
                    <p className="text-[12.5px] font-bold text-purple-300 flex items-center gap-1.5">
                      <CircleDot className="h-4 w-4 shrink-0 text-purple-400" />
                      <span>{currentCity.quest}</span>
                    </p>
                  </div>
                </div>

                {/* Right side RPG element: Boss and Quest embark triggers */}
                <div className="md:col-span-5 bg-white/[0.01] border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-6">
                  <div className="space-y-2">
                    <span className="text-[9px] font-mono font-bold text-gray-500 uppercase block text-left">
                      Area Boss challenge:
                    </span>
                    
                    {/* Boss card */}
                    <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-500/15 flex items-center space-x-2 text-left">
                      <Sword className="h-8 w-8 text-rose-400 bg-rose-950/40 p-1.5 rounded-lg shrink-0" />
                      <div>
                        <h5 className="text-xs font-black text-white">{currentCity.bossName}</h5>
                        <p className="text-[9px] text-purple-300">Difficulty: {currentCity.difficulty}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400 font-light">XP Reward:</span>
                      <span className="text-cyan-400 font-mono font-bold">+{currentCity.xpReward} XP</span>
                    </div>

                    <button
                      onClick={() => handleEmbarkQuest(currentCity)}
                      disabled={currentCity.status === "locked" || isSimulatingQuest}
                      className={`w-full py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center space-x-1.5 border cursor-pointer transition-all ${
                        currentCity.status === "locked"
                          ? "bg-white/5 border-white/5 text-gray-500 cursor-not-allowed"
                          : "bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border-cyan-500/30 active:scale-95"
                      }`}
                    >
                      <Zap className="h-4 w-4" />
                      <span>{isSimulatingQuest ? "Tackling Boss..." : "Defeat Area Boss"}</span>
                    </button>
                  </div>
                </div>

              </div>

            </div>

            {/* Simulated quest execution animations results page */}
            <div className="pt-6 border-t border-white/5 mt-6">
              <AnimatePresence mode="wait">
                {isSimulatingQuest ? (
                  <motion.div
                    key="simulating-rpg"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center space-x-3 bg-purple-950/15 border border-purple-500/10 p-4 rounded-xl leading-relaxed justify-center"
                  >
                    <Dices className="h-5 w-5 text-purple-400 animate-spin shrink-0" />
                    <span className="text-xs font-mono font-medium text-purple-300 animate-pulse">
                      Consulting step-by-step notes logs & calculating Socratic battle dice throw...
                    </span>
                  </motion.div>
                ) : questResult ? (
                  <motion.div
                    key="quest-done"
                    initial={{ scale: 0.96, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-emerald-950/20 border border-emerald-500/20 p-4 rounded-xl text-center flex items-center justify-between"
                  >
                    <p className="text-xs text-emerald-300 leading-relaxed font-semibold flex items-center space-x-2">
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
                      <span>{questResult}</span>
                    </p>
                    <button 
                      onClick={() => setQuestResult(null)}
                      className="text-[10px] uppercase font-mono tracking-widest text-[#a78bfa] font-bold"
                    >
                      Clear
                    </button>
                  </motion.div>
                ) : (
                  <div className="bg-[#120e2e]/50 border border-cyan-500/5 p-4 rounded-xl flex items-center space-x-3 leading-snug">
                    <Bot className="h-5 w-5 text-cyan-400 shrink-0" />
                    <p className="text-xs text-gray-400 font-light">
                      <strong className="text-white">Knowledge Universe Tip:</strong> StudyVerse doesn't feed you answers. Embark on quests and defeat area bosses to unlock deep learning metrics and reveal hidden core conceptual weaknesses!
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
