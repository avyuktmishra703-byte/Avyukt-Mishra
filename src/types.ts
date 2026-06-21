export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface SourceDocument {
  id: string;
  title: string;
  type: "pdf" | "doc" | "sheet" | "slide" | "web" | "youtube" | "video" | "text";
  size?: string;
  charCount?: number;
  content: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface PodcastEpisode {
  title: string;
  summary: string;
  segments: {
    speaker: string;
    text: string;
  }[];
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  institution: string;
  quote: string;
  avatarUrl: string;
  stars: number;
}
