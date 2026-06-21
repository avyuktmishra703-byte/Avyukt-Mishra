import React, { useState, useEffect, useRef } from "react";
import { 
  Flame, 
  TrendingUp, 
  BookOpen, 
  Award, 
  CheckCircle, 
  Plus, 
  Calendar, 
  Clock, 
  Sparkles,
  Heart,
  ChevronRight,
  BookOpenCheck,
  Play,
  Pause,
  RotateCcw,
  Bell,
  BellOff,
  Coffee
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function DashboardPreview() {
  // Goal checklist state
  const [goals, setGoals] = useState([
    { id: "g-1", text: "Digest Spaced Repetition science logs", completed: true, points: 15 },
    { id: "g-2", text: "Complete 15-question Practice midterm on CLT", completed: false, points: 25 },
    { id: "g-3", text: "Synthesize expert podcast overview for Biology textbook", completed: false, points: 30 },
    { id: "g-4", text: "Sync google calendar schedule with Study Planner", completed: true, points: 10 }
  ]);

  // Click handler to toggle goal completions
  const handleToggleGoal = (id: string) => {
    setGoals(goals.map(g => g.id === id ? { ...g, completed: !g.completed } : g));
  };

  // Math metrics based on goals completions
  const completedCount = goals.filter(g => g.completed).length;
  const totalPoints = goals.reduce((sum, g) => sum + (g.completed ? g.points : 0), 0);
  const overallProgressPercent = Math.round((completedCount / goals.length) * 100);

  // Pre-configured badges lists
  const achievementBadges = [
    { name: "Mind Palace", desc: "Linked first 10 source notes", icon: BookOpen, color: "from-purple-500 to-indigo-500", glow: "text-purple-400" },
    { name: "Active Thinker", desc: "Achieved 100% on active quiz", icon: Award, color: "from-indigo-500 to-cyan-500", glow: "text-cyan-400" },
    { name: "Podcast Elite", desc: "Listened to 5 audio overviews", icon: Flame, color: "from-cyan-500 to-emerald-500", glow: "text-emerald-400" },
    { name: "Spacing Master", desc: "Maintained 12-day card streak", icon: BookOpenCheck, color: "from-emerald-500 to-purple-500", glow: "text-purple-300" }
  ];

  // Pomodoro states
  const [selectedDuration, setSelectedDuration] = useState(25); // minutes preset
  const [timeLeft, setTimeLeft] = useState(25 * 60); // remaining seconds
  const [timerActive, setTimerActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [totalCompletedCycles, setTotalCompletedCycles] = useState(0);
  const [notificationPermission, setNotificationPermission] = useState<string>("unsupported");

  // Sync Notification permission on mount
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  // Request Notification permission
  const requestNotificationPermission = async () => {
    if (typeof window !== "undefined" && "Notification" in window) {
      try {
        const permission = await Notification.requestPermission();
        setNotificationPermission(permission);
      } catch (err) {
        console.warn("Failed requesting notification permissions in sandbox", err);
      }
    }
  };

  // Timer complete function
  const handleTimerComplete = () => {
    // 1. Desktop Notification
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      try {
        const title = isBreak ? "Break Over!" : "Focus Cycle Complete!";
        const body = isBreak 
          ? "Ready to tap back into flow? Time to resume study." 
          : "Superb focus! Take a 5-minute breather now.";
        new Notification(title, {
          body,
          icon: "/favicon.ico"
        });
      } catch (err) {
        console.warn("Notification error within sandbox:", err);
      }
    }

    // 2. Synthesize audio buzzer hook
    if (typeof window !== "undefined") {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          const ctx = new AudioContextClass();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
          osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.15); // E5
          osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.3); // G5
          gain.gain.setValueAtTime(0.08, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.7);
        }
      } catch (e) {
        console.warn("Audio feedback initialization bypassed", e);
      }
    }

    // Toggle structure
    if (!isBreak) {
      setTotalCompletedCycles(prev => prev + 1);
      setIsBreak(true);
      setTimeLeft(5 * 60); // 5 minutes break
    } else {
      setIsBreak(false);
      setTimeLeft(selectedDuration * 60);
    }
  };

  // Run countdown loop
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerActive) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setTimerActive(false);
            clearInterval(interval!);
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, isBreak, selectedDuration]);

  // Duration selection helper
  const handleSelectDuration = (minutes: number) => {
    setSelectedDuration(minutes);
    if (!timerActive) {
      setTimeLeft(minutes * 60);
      setIsBreak(false);
    }
  };

  // Reset timer helper
  const handleReset = () => {
    setTimerActive(false);
    setIsBreak(false);
    setTimeLeft(selectedDuration * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const totalPossibleSeconds = isBreak ? 5 * 60 : selectedDuration * 60;
  const progressRatio = Math.max(0, Math.min(1, timeLeft / totalPossibleSeconds));

  return (
    <section id="dashboard" className="py-24 relative overflow-hidden bg-[#030014]/60 border-b border-white/5">
      
      {/* Background radial highlight */}
      <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] rounded-full bg-purple-500/5 blur-[100px] -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Caption */}
        <div className="text-center space-y-4 mb-16">
          <span className="text-xs font-mono font-bold tracking-widest text-[#a78bfa] uppercase">
            PRODUCTIVITY WORKSPACE
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Comprehensive Progress Tracking
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto text-sm">
            StudyVerse AI doesn't just synthesize documents—it structures your studying to increase retention, focus attention, and keep your productivity curves climbing.
          </p>
        </div>

        {/* Master Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* 1. Left Column: Study Streak and Progress Circles (lg:col-span-4) */}
          <div className="lg:col-span-4 flex flex-col space-y-6">
            
            {/* Streak card */}
            <div className="glass-panel p-6 rounded-2xl flex items-center justify-between relative overflow-hidden group hover-glow transition-all duration-300">
              <div className="space-y-2 text-left relative z-10">
                <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider block">
                  Active Consistency
                </span>
                <h3 className="text-3xl font-black text-white font-mono flex items-center gap-2">
                  <span>12 Days</span>
                  <Flame className="h-7 w-7 text-red-500 fill-red-500 animate-bounce" />
                </h3>
                <p className="text-xs text-gray-400">
                  You are in the top **4% of worldwide learners** this week! Keep the active streak ascending.
                </p>
              </div>
              
              {/* Giant abstract backdrop logo */}
              <div className="absolute right-0 bottom-0 translate-y-1/3 translate-x-1/10 text-red-500/5 select-none pointer-events-none transition-transform group-hover:scale-110">
                <Flame className="h-44 w-44" />
              </div>
            </div>

            {/* Circular Progress Panel */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between text-left h-full relative overflow-hidden">
              <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider block mb-4">
                Active Core Progress
              </span>
              
              <div className="grid grid-cols-2 gap-4 items-center mb-4">
                {/* Progress Wheel */}
                <div className="flex justify-center relative py-2">
                  <svg className="w-24 h-24 transform -rotate-90">
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="rgba(255,255,255,0.05)"
                      strokeWidth="8"
                      fill="transparent"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="url(#gradient-purple-cyan-progress)"
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 40}
                      strokeDashoffset={2 * Math.PI * 40 * (1 - overallProgressPercent / 100)}
                      className="transition-all duration-1000 ease-out"
                    />
                    <defs>
                      <linearGradient id="gradient-purple-cyan-progress" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#c084fc" />
                        <stop offset="100%" stopColor="#22d3ee" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-black text-white font-mono">{overallProgressPercent}%</span>
                    <span className="text-[9px] text-gray-500 font-mono tracking-widest uppercase">GOALS</span>
                  </div>
                </div>

                {/* Legend list stats */}
                <div className="space-y-3">
                  <div className="space-y-0.5">
                    <span className="text-2xl font-black text-white font-mono">{totalPoints}XP</span>
                    <p className="text-[10px] text-gray-400 capitalize">Weekly study points gained</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-lg font-bold text-cyan-400 font-mono">{completedCount} / {goals.length}</span>
                    <p className="text-[10px] text-gray-400 capitalize">Completed study tasks</p>
                  </div>
                </div>
              </div>

              {/* Progress message tag */}
              <div className="bg-[#120e29] border border-cyan-500/10 p-3 rounded-xl flex items-center space-x-2.5">
                <TrendingUp className="h-4 w-4 text-cyan-400 animate-pulse" />
                <span className="text-[11px] text-gray-300 leading-normal">
                  Toggle goals on the right pane to watch your XP points and progress rings advance!
                </span>
              </div>
            </div>

          </div>

          {/* 2. Middle Column: Pomodoro Focus Timer Card (lg:col-span-4) */}
          <div className="lg:col-span-4 flex flex-col">
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between text-left h-full relative overflow-hidden">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono text-pink-400 font-bold uppercase tracking-wider block">
                    Focus Dial Pomodoro
                  </span>
                  
                  {/* Notifications permission triggers */}
                  <div>
                    {notificationPermission === "granted" ? (
                      <span className="flex items-center space-x-1 text-[10px] font-mono text-emerald-400" title="Desktop alerts enabled">
                        <Bell className="h-3 w-3" />
                        <span>ALERTS ON</span>
                      </span>
                    ) : notificationPermission === "denied" ? (
                      <span className="flex items-center space-x-1 text-[10px] font-mono text-red-400" title="Notifications blocked manually">
                        <BellOff className="h-3 w-3" />
                        <span>MUTED</span>
                      </span>
                    ) : (
                      <button
                        onClick={requestNotificationPermission}
                        className="flex items-center space-x-1 text-[10px] font-mono text-cyan-400 hover:underline cursor-pointer"
                        title="Click to request Desktop notifications"
                      >
                        <Bell className="h-3 w-3 animate-pulse" />
                        <span>ENABLE ALERTS</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Subtitle indicators */}
                <div className="flex items-center gap-1.5 mb-6 text-sm">
                  {isBreak ? (
                    <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold rounded uppercase tracking-wider flex items-center gap-1 font-mono">
                      <Coffee className="h-3 w-3" />
                      <span>Take a Break</span>
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 bg-pink-500/10 text-pink-400 border border-pink-500/20 text-[10px] font-bold rounded uppercase tracking-wider flex items-center gap-1 font-mono">
                      <Clock className="h-3 w-3" />
                      <span>Study Interval</span>
                    </span>
                  )}
                  <span className="text-[10px] font-mono text-gray-500">
                    Cycle #{totalCompletedCycles + 1}
                  </span>
                </div>

                {/* Main countdown displays */}
                <div className="flex flex-col items-center justify-center py-4 relative">
                  <div className="relative flex items-center justify-center">
                    {/* SVG ring */}
                    <svg className="w-32 h-32 transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="54"
                        stroke="rgba(255,255,255,0.03)"
                        strokeWidth="6"
                        fill="transparent"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="54"
                        stroke={isBreak ? "url(#gradient-break)" : "url(#gradient-focus)"}
                        strokeWidth="6"
                        fill="transparent"
                        strokeDasharray={2 * Math.PI * 54}
                        strokeDashoffset={2 * Math.PI * 54 * (1 - progressRatio)}
                        className="transition-all duration-300 ease-linear"
                        strokeLinecap="round"
                      />
                      <defs>
                        <linearGradient id="gradient-focus" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#ec4899" />
                          <stop offset="100%" stopColor="#ef4444" />
                        </linearGradient>
                        <linearGradient id="gradient-break" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#06b6d4" />
                          <stop offset="100%" stopColor="#10b981" />
                        </linearGradient>
                      </defs>
                    </svg>
                    
                    {/* Visual Numbers */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                      <span className="text-3xl font-black text-white font-mono tracking-tight leading-none">
                        {formatTime(timeLeft)}
                      </span>
                      <span className="text-[9px] text-gray-500 font-mono mt-1 tracking-wider uppercase">
                        {isBreak ? "Breath loop" : "Active Flow"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Duration select chip menus */}
                <div className="mt-4">
                  <span className="text-[9px] font-mono font-bold text-gray-500 uppercase tracking-wider block mb-2 text-center">
                    Preset study cycles
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {[15, 25, 45, 60].map((mins) => (
                      <button
                        key={mins}
                        onClick={() => handleSelectDuration(mins)}
                        className={`py-1.5 px-1 rounded-lg border text-[11px] font-bold font-mono tracking-wider transition-all cursor-pointer ${
                          selectedDuration === mins && !isBreak
                            ? "bg-pink-600/20 text-pink-300 border-pink-500/40" 
                            : "bg-white/[0.01] text-gray-400 border-white/5 hover:text-white"
                        }`}
                      >
                        {mins}m
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action play buttons */}
              <div className="pt-6 border-t border-white/5 mt-6 grid grid-cols-2 gap-3">
                <button
                  onClick={() => setTimerActive(!timerActive)}
                  className={`py-2 px-3.5 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-bold font-mono tracking-wide transition-all cursor-pointer ${
                    timerActive 
                      ? "bg-amber-500/10 text-amber-300 border-amber-500/20 hover:bg-amber-500/20" 
                      : "bg-pink-500/10 text-pink-300 border-pink-500/20 hover:bg-pink-500/20"
                  }`}
                >
                  {timerActive ? (
                    <>
                      <Pause className="h-4.5 w-4.5" />
                      <span>PAUSE</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4.5 w-4.5" />
                      <span>FOCUS TIME</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleReset}
                  className="py-2 px-3.5 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-gray-300 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold font-mono tracking-wide transition-all cursor-pointer"
                  title="Reset focus cycle"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>RESET</span>
                </button>
              </div>
            </div>
          </div>

          {/* 3. Right Column: Recent Notes Shelf & Interactive Goals (lg:col-span-4) */}
          <div className="lg:col-span-4 flex flex-col space-y-6">
            
            {/* Recent Notes Shelf */}
            <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between text-left">
              <div>
                <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider block mb-4">
                  Recent Notes Shelf
                </span>
                <div className="space-y-3">
                  {[
                    { title: "Cognitive Load Summary", date: "2 hrs ago", items: "18 logs" },
                    { title: "Spaced Retention Science", date: "Yesterday", items: "12 logs" },
                    { title: "Biology Midterm Prep Booklet", date: "3 days ago", items: "45 logs" }
                  ].map((note, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        const demo = document.getElementById("demo");
                        if (demo) demo.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="p-2.5 rounded-xl bg-white/[0.01] hover:bg-white/5 border border-white/5 transition-all duration-300 cursor-pointer flex items-center justify-between"
                    >
                      <div className="text-left space-y-0.5">
                        <h4 className="text-xs font-bold text-white truncate max-w-[130px]">{note.title}</h4>
                        <span className="text-[9.5px] text-gray-500 block">{note.date} • {note.items}</span>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-purple-400" />
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  const demo = document.getElementById("demo");
                  if (demo) demo.scrollIntoView({ behavior: "smooth" });
                }}
                className="mt-4 w-full py-2 bg-purple-500/10 hover:bg-purple-500/15 border border-purple-500/10 rounded-xl text-center text-xs font-semibold text-purple-300 transition-colors cursor-pointer"
              >
                Open Study Studio
              </button>
            </div>

            {/* Interactive study goals */}
            <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between text-left">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider block mb-4">
                  Interactive Study Goals
                </span>
                
                <div className="space-y-2.5">
                  {goals.map((g) => (
                    <div
                      key={g.id}
                      onClick={() => handleToggleGoal(g.id)}
                      className={`flex items-start justify-between p-2.5 rounded-xl border transition-all duration-300 cursor-pointer ${
                        g.completed
                          ? "bg-purple-950/20 border-purple-500/20 text-purple-300"
                          : "bg-white/[0.01] border-white/5 hover:border-white/10 text-white"
                      }`}
                    >
                      <div className="flex items-start space-x-2.5 max-w-[85%] text-left">
                        <div className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                          g.completed ? "bg-purple-500 border-purple-400 text-white" : "border-white/20"
                        }`}>
                          {g.completed && <CheckCircle className="h-3.5 w-3.5" />}
                        </div>
                        <span className={`text-[11.5px] leading-tight font-medium ${g.completed ? "line-through text-gray-500" : ""}`}>
                          {g.text}
                        </span>
                      </div>
                      <span className="text-[9px] font-mono font-bold text-cyan-400 font-medium font-bold">+{g.points}XP</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 mt-4 flex items-center justify-between">
                <span className="text-[10px] text-gray-500 font-light">Goals update learning cycles</span>
                <div className="flex items-center space-x-1 text-cyan-300">
                  <Sparkles className="h-3 w-3" />
                  <span className="text-[10.5px] font-mono font-bold">XP Gained: {totalPoints} / 80</span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Master Bento bottom element: Badges wall */}
        <div className="glass-panel p-5 rounded-2xl text-left mt-6">
          <span className="text-[10px] font-mono text-[#a78bfa] font-bold uppercase tracking-wider block mb-4">
            Achievement Badges Wall
          </span>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {achievementBadges.map((badge, bIdx) => {
              const BadgeIcon = badge.icon;
              return (
                <div
                  key={bIdx}
                  className="group/badge bg-white/[0.01] hover:bg-white/[0.04] border border-white/5 hover:border-purple-500/20 p-3.5 rounded-2xl text-center flex flex-col items-center justify-center space-y-2 relative overflow-hidden transition-all duration-300"
                >
                  <div className={`p-2.5 rounded-xl bg-gradient-to-br ${badge.color} bg-opacity-25 flex items-center justify-center text-white scale-100 group-hover/badge:scale-115 transition-transform`}>
                    <BadgeIcon className="h-5 w-5 text-white" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-xs font-extrabold text-white block truncate">{badge.name}</span>
                    <span className="text-[9px] text-gray-500 block truncate">{badge.desc}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}
