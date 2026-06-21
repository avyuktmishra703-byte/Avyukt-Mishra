import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// Initialize GoogleGenAI SDK lazily to prevent server crash if key is missing/invalid
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    } else {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Falling back to local smart mocks.");
    }
  }
  return aiClient;
}

// 0. File and URL Processors for Adding Sources
app.post("/api/sources/process-file", async (req, res) => {
  try {
    const { fileName, fileType, base64Data } = req.body;
    if (!fileName || !base64Data) {
      return res.status(400).json({ error: "Missing fileName or base64Data" });
    }

    const client = getGeminiClient();
    
    // Calculate approximate size
    const approxSizeKb = Math.round((base64Data.length * 3 / 4) / 1024);
    const sizeStr = approxSizeKb > 1024 ? `${(approxSizeKb / 1024).toFixed(1)} MB` : `${approxSizeKb} KB`;

    // 1. If it's a simple text file, decode directly
    const textMimeTypes = ["text/plain", "text/csv", "application/json", "text/markdown", "text/html", "text/css", "application/javascript"];
    if (textMimeTypes.includes(fileType) || fileName.endsWith(".txt") || fileName.endsWith(".md") || fileName.endsWith(".csv") || fileName.endsWith(".json")) {
      const decodedText = Buffer.from(base64Data, "base64").toString("utf-8");
      return res.json({
        id: `src-file-${Date.now()}`,
        title: fileName,
        type: "text",
        size: sizeStr,
        charCount: decodedText.length,
        content: decodedText
      });
    }

    // 2. Binary or heavy media dynamic AI parsing
    if (!client) {
      const placeholderText = `[Preview Mode - Simulated File Extraction for ${fileName}]
This is a comprehensive text mockup of the uploaded file ${fileName} (${sizeStr}) containing a high-fidelity outline of study notes.

## File Overview
- **Name**: ${fileName}
- **Type**: ${fileType || "Unknown"}
- **Size**: ${sizeStr}

## Academic Concepts Checklist
1. **Core Premise**: This file covers the structured elements of your course syllabus.
2. **Important Formulae / Frameworks**:
   - Working recall thresholds (7 items).
   - Multi-modal sensory encoding.
3. **Application Exercises**: See the Quiz panel to practice with questions derived from this document!

*(To parse this file with real-time multi-modal Gemini extraction, connect your real API Key in Settings > Secrets)*`;

      return res.json({
        id: `src-file-${Date.now()}`,
        title: fileName,
        type: fileType.includes("pdf") ? "pdf" : fileType.includes("word") || fileType.includes("docx") ? "doc" : fileType.includes("video") || fileType.includes("mp4") ? "video" : "doc",
        size: sizeStr,
        charCount: placeholderText.length,
        content: placeholderText
      });
    }

    // Multi-modal inlineData payload for Gemini
    let geminiMimeType = fileType || "application/pdf";
    if (fileName.endsWith(".pdf")) geminiMimeType = "application/pdf";
    else if (fileName.endsWith(".mp4")) geminiMimeType = "video/mp4";
    else if (fileName.endsWith(".mp3")) geminiMimeType = "audio/mp3";
    else if (fileName.endsWith(".wav")) geminiMimeType = "audio/wav";
    else if (fileName.endsWith(".docx")) {
      geminiMimeType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    }

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: geminiMimeType,
            data: base64Data
          }
        },
        "Please perform a complete, deep study-level text extraction from this file. Extract all key academic concepts, main theories, structured study outlines, and any logical formulas or bullet points. Preserve the academic tone of the context. Format your response elegantly in Markdown with clear headers and bullet points. Do not mention that you are extracting, just output the study text."
      ]
    });

    const parsedText = response.text || `Failed to extract text from ${fileName}. Please paste its text as a copied note instead.`;

    res.json({
      id: `src-file-${Date.now()}`,
      title: fileName,
      type: fileType.includes("pdf") ? "pdf" : fileType.includes("video") || fileType.includes("mp4") ? "video" : "doc",
      size: sizeStr,
      charCount: parsedText.length,
      content: parsedText
    });

  } catch (error: any) {
    console.error("Error in /api/sources/process-file:", error);
    res.status(500).json({ error: error.message || "Failed to process uploaded file" });
  }
});

app.post("/api/sources/process-url", async (req, res) => {
  try {
    const { url, type } = req.body;
    if (!url) {
      return res.status(400).json({ error: "Missing url parameter" });
    }

    const client = getGeminiClient();

    // 1. YouTube processing
    if (type === "youtube" || url.includes("youtube.com") || url.includes("youtu.be")) {
      let videoId = "";
      try {
        const urlObj = new URL(url);
        if (urlObj.hostname.includes("youtu.be")) {
          videoId = urlObj.pathname.split("/")[1];
        } else {
          videoId = urlObj.searchParams.get("v") || "";
        }
      } catch (e) {
        const matches = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i);
        if (matches) videoId = matches[1];
      }

      if (!client) {
        const videoTitle = videoId ? `YouTube Lecture (${videoId})` : "YouTube Lecture Video";
        const content = `[Local Preview Mode - YouTube Note Outline]
Target URL: ${url}
Video ID: ${videoId || "Unknown"}

## Core Educational Highlights from this Video:
1. **Interactive Retrieval Practice**: Highlighting and reading is passive. Actively drawing models or attempting practice questions is the golden path.
2. **Concept Maps**: Building connection nodes helps anchor newly acquired knowledge onto pre-existing schema nets.
3. **Spaced Mastery**: Revisiting concepts at 1-day, 3-day, and 7-day barriers halts Ebbinghaus forgetting curves.

*(Connect your Gemini API Key in Settings > Secrets to auto-generate a custom structured transcription reference right from this URL)*`;

        return res.json({
          id: `src-yt-${Date.now()}`,
          title: videoTitle,
          type: "youtube",
          size: "4 KB",
          content: content
        });
      }

      // If client exists, perform search-grounding/knowledge mapping of the YouTube subject/transcript summary
      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `I want to study the educational/informational concepts of the YouTube video at this address: ${url}. Write a highly detailed study note overview and lecture brief on the expected topic/transcript of this video in clean structured markdown (using headers, lists, and bold highlighting). Search for details of this video to draw accurate specifics: URL: ${url}.`,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      const videoExplanation = response.text || `Study notes for YouTube video: ${url}`;
      
      let title = "YouTube Video Summary";
      try {
        const titleMatch = videoExplanation.match(/^# (.*)/m);
        if (titleMatch) title = titleMatch[1];
        else {
          title = `YouTube Lecture Notes (${videoId || "Video"})`;
        }
      } catch (e) {}

      return res.json({
        id: `src-yt-${Date.now()}`,
        title: title,
        type: "youtube",
        size: "8 KB",
        content: videoExplanation
      });
    }

    // 2. Standard Web URL Scraping / Scraping & Summary
    let scrapedText = "";
    let pageTitle = "Web Article";
    try {
      const fetchRes = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" } });
      const htmlText = await fetchRes.text();
      scrapedText = htmlText
        .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, "")
        .replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .substring(0, 15000); // Grab a reasonable chunk
      
      const titleMatch = htmlText.match(/<title>([^<]+)<\/title>/i);
      if (titleMatch) pageTitle = titleMatch[1].trim();
    } catch (e: any) {
      console.warn("Direct fetch of Web URL scraping failed:", e.message);
      scrapedText = "";
    }

    if (!client) {
      const content = `[Local Preview Mode - Webpage Outline]
Source URL: ${url}
Title parsed: ${pageTitle}

## Extracted Article Segment Outline:
${scrapedText ? scrapedText.substring(0, 500) + "..." : "Failed to extract web content directly due to server network controls. Paste text manually using the 'Pasted Text' tab to study instantly."}

*(To auto-summarize files and websites, connect your Gemini API Key in Settings > Secrets)*`;

      return res.json({
        id: `src-web-${Date.now()}`,
        title: pageTitle.length > 50 ? `${pageTitle.substring(0, 47)}...` : pageTitle,
        type: "web",
        size: "3 KB",
        content: content
      });
    }

    // If client exists, ask Gemini to write a perfect clean structural note summary/extraction
    const promptMessage = scrapedText 
      ? `Below is the scraped text content of the website URL: ${url}. Please restructure it into a beautifully formatted, highly coherent academic research briefing. Ignore ads, boilerplate, and navigation headers. Ensure it contains the core findings, main arguments, and important facts.
      
      Scraped content: ${scrapedText}`
      : `Please access the web article at ${url} and produce a stellar Academic Study Note summarizing all main concepts, theories, and key takeaways in a beautiful, structured Markdown format (headers, lists, bold concepts).`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptMessage,
      config: {
        tools: scrapedText ? undefined : [{ googleSearch: {} }]
      }
    });

    const webSummary = response.text || `Failed to produce summary for standard URL: ${url}`;

    res.json({
      id: `src-web-${Date.now()}`,
      title: pageTitle.length > 50 ? `${pageTitle.substring(0, 47)}...` : pageTitle,
      type: "web",
      size: `${Math.round(webSummary.length * 1.5 / 1024)} KB`,
      charCount: webSummary.length,
      content: webSummary
    });

  } catch (error: any) {
    console.error("Error in /api/sources/process-url:", error);
    res.status(500).json({ error: error.message || "Failed to process website URL" });
  }
});

// 1. Chat Completion API Route
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, sources, model, topic } = req.body;
    const client = getGeminiClient();

    // Prepare content with sources injected as context
    let sourcesPrompt = "";
    if (sources && sources.length > 0) {
      sourcesPrompt = "You have access to the following source documents as context:\n\n" +
        sources.map((src: any, index: number) => `--- SOURCE ${index + 1}: ${src.title} ---\n${src.content || src.text}`).join("\n\n") +
        "\n\nUse this context to answer the user's questions. If the source material does not contain the answer, use your pre-existing knowledge to answer clearly, but indicate that you expanded beyond the source context. Keep answers well-formatted in markdown with lists and key points highlighted.\n\n";
    }

    const systemInstruction = `You are StudyVerse AI, a personal study companion and intelligent research assistant inspired by NotebookLM. 
Your goal is to help students, teachers, and lifelong learners master subjects step-by-step.
Be encouraging, helpful, and academically precise.
Use clean formatting, markdown headings, subheadings, lists, and highlighting or code blocks where appropriate.
${sourcesPrompt}`;

    const activeModel = model || "gemini-3.5-flash";

    if (!client) {
      // Return beautiful, smart fallback response if no API key is provided
      const lastUserMsg = messages[messages.length - 1]?.content || "Hello";
      const fallbackReply = `## Welcome to StudyVerse AI! (Local Mode)

*Note: The server is operating in preview sandbox. Connect your real **Gemini API Key** in **Settings > Secrets** to unlock live responses.*

Here's an analysis of your prompt *"${lastUserMsg}"*:

1. **Active Core Elements**: Study Companion active.
2. **Contextual Knowledge**: You have **${sources?.length || 0} files** selected as source knowledge.
3. **Structured Advice**:
   - Focus on breaking long topics into small digestible concepts.
   - Use our built-in **Quiz Generator** to validate your current knowledge.
   - Summarize heavy PDFs using the **PDF Summarizer** feature.

Would you like to generate flashcards or simulate a podcast discussion based on your files instead?`;
      
      return res.json({ text: fallbackReply });
    }

    // Adapt user messages to parts payload
    // Filter to ensure only valid messages are sent
    const contentsPayload = messages.map((m: any) => {
      return {
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      };
    });

    const response = await client.models.generateContent({
      model: activeModel,
      contents: contentsPayload,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const generatedText = response.text || "I was unable to formulate a response. Please try again.";
    res.json({ text: generatedText });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

// 2. Quiz Generator API Route
app.post("/api/generate-quiz", async (req, res) => {
  try {
    const { sources, topic } = req.body;
    const client = getGeminiClient();

    const promptMessage = topic 
      ? `Generate a beautiful 5-question multiple choice quiz about "${topic}".` 
      : "Generate a beautiful 5-question multiple choice quiz based on the uploaded source documents.";

    const systemInstruction = `You are a professional quiz maker. Generate 5 multiple-choice questions. 
Each question must have exactly 4 choices (A, B, C, D) and a clear 'correctAnswer' (either 'A', 'B', 'C', or 'D'), along with an educational 'explanation' for the student.
Format your output as a valid JSON array of objects. Do not wrap in markdown blocks, return ONLY raw JSON. Each object in the array must look like:
{
  "question": "What is the capital of France?",
  "options": ["A) London", "B) Berlin", "C) Paris", "D) Madrid"],
  "correctAnswer": "C",
  "explanation": "Paris is the capital of France, known for its rich culture, history, and the Eiffel Tower."
}`;

    if (!client) {
      // Mock Quiz response if key is missing
      const mockQuiz = [
        {
          question: `What is the primary objective of StudyVerse AI's active learning engine?`,
          options: [
            "A) Passively recording lectures for later playback",
            "B) Automating rote memorization through intelligent flashcards and customized step-by-step guidance",
            "C) Serving as a standard cloud storage library for PDFs",
            "D) Replacing face-to-face teachers entirely"
          ],
          correctAnswer: "B",
          explanation: "StudyVerse AI focuses on active learning strategies such as quizzes, flashcards, automated podcasts, and interactive Q&A to promote deep, structured comprehension."
        },
        {
          question: `Which learning method is proven to have the highest retention according to research?`,
          options: [
            "A) Re-reading text passages repeatedly",
            "B) Passive video watching",
            "C) Active recall and spaced repetition (e.g. flashcards & quizzes)",
            "D) Highlighting paragraphs in a PDF"
          ],
          correctAnswer: "C",
          explanation: "Testing your knowledge actively forces the brain to retrieve information, strengthening neural pathways and boosting long-term retention compared to passive reading styles."
        },
        {
          question: `In StudyVerse AI, what is the role of the Podcast Generator?`,
          options: [
            "A) Broadcasting live radio signals to local students",
            "B) Playing music playlists during intense study hours",
            "C) Formatting documents into standard text file logs",
            "D) Synthesizing written study materials into a dynamic, two-host dialogue/discussion"
          ],
          correctAnswer: "D",
          explanation: "The Podcast Generator structures heavy source texts into an lively, smart, auditory summary to support auditive learners."
        }
      ];
      return res.json({ quiz: mockQuiz });
    }

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptMessage,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswer: { type: Type.STRING },
              explanation: { type: Type.STRING }
            },
            required: ["question", "options", "correctAnswer", "explanation"]
          }
        }
      }
    });

    const text = response.text || "[]";
    const quizData = JSON.parse(text);
    res.json({ quiz: quizData });
  } catch (error: any) {
    console.error("Error in /api/generate-quiz:", error);
    res.status(500).json({ error: error.message || "Failed to generate quiz" });
  }
});

// 3. Flashcards Generator API Route
app.post("/api/generate-flashcards", async (req, res) => {
  try {
    const { sources, topic } = req.body;
    const client = getGeminiClient();

    const promptMessage = topic
      ? `Generate 6 high-quality flashcards about "${topic}".`
      : "Generate 6 high-quality flashcards summarizing the core concepts found in the source documents.";

    const systemInstruction = `You are a study card creator. Create 6 high-retention flashcards with a concise 'front' question/term and a clear 'back' answer/concept explanation. Keep answers highly professional and actionable.
Format your output as a valid JSON array of objects. Each object in the array must look like:
{
  "front": "Photosynthesis",
  "back": "The process by which green plants and some other organisms use sunlight to synthesize nutrients from carbon dioxide and water, producing oxygen as a byproduct."
}`;

    if (!client) {
      const mockFlashcards = [
        { front: "Cognitive Load Theory", back: "The psychological framework detailing how limited working memory holds information, emphasizing minimizing unnecessary clutter to optimize actual learning." },
        { front: "Spaced Repetition", back: "An evidence-based learning technique performed over increasing intervals to exploit the psychological spacing effect, greatly optimizing memory storage." },
        { front: "Active Recall", back: "The mechanism of testing oneself instead of passively reading text, forcing the pathways of memory to solidify during recall." },
        { front: "Dual Coding Theory", back: "Using both visual details and auditory or written terms to help process new knowledge through two distinct cognitive pathways." },
        { front: "Pomodoro Technique", back: "A time-management methodology dividing heavy study efforts into 25-minute absolute focus units separated by short breaks to maintain peak cognitive state." },
        { front: "Feynman Technique", back: "A mental model where you explain complex material to yourself or others using extremely simple, analogy-rich words to highlight conceptual gaps." }
      ];
      return res.json({ flashcards: mockFlashcards });
    }

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptMessage,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              front: { type: Type.STRING },
              back: { type: Type.STRING }
            },
            required: ["front", "back"]
          }
        }
      }
    });

    const text = response.text || "[]";
    const flashcardData = JSON.parse(text);
    res.json({ flashcards: flashcardData });
  } catch (error: any) {
    console.error("Error in /api/generate-flashcards:", error);
    res.status(500).json({ error: error.message || "Failed to generate flashcards" });
  }
});

// 4. Audio Podcast Generator API Route
app.post("/api/generate-podcast", async (req, res) => {
  try {
    const { sources, topic } = req.body;
    const client = getGeminiClient();

    const topicDesc = topic ? `focused on "${topic}"` : "synthesized from the shared study sources";
    const promptMessage = `Create an audio script overview ${topicDesc}. It must be structured as an engaging conversational dialogue between two learning science experts: 'Host Alpha' (curious, loves real-world analogies) and 'Host Beta' (deep thinker, cites exact details). Make it exciting, warm, smart, and witty. Generate 4 key exchange points.`;

    const systemInstruction = `You are a premier podcast writer. Create a natural, lively dialogue.
Format your output as a valid JSON object that contains a 'title', a brief 'summary' of the podcast episode, and an array of 'segments' containing the dialogue script. Include an array of speakers and their corresponding roles.
Do not wrap in markdown or prefix. Return only Raw JSON looking like:
{
  "title": "Unlocking the Science of Learning",
  "summary": "Alpha and Beta unpack study strategies and active recall techniques.",
  "segments": [
    { "speaker": "Host Alpha", "text": "Hey everyone! Welcome back. Today we are digging into study secrets." },
    { "speaker": "Host Beta", "text": "Absolutely, Alpha. Most students study backwards. Passive re-reading is a trap!" }
  ]
}`;

    if (!client) {
      const mockPodcast = {
        title: "StudyVerse AI Deep Dive: The Science of Active Recall",
        summary: "Co-hosts Alpha and Beta sit down to discuss active recall, cognitive load constraints, and how students can optimize study habits using AI.",
        segments: [
          { speaker: "Host Alpha", text: "Hey there study universe! Welcome to another StudyVerse AI Overview. Today we are looking at something practical: why do standard study methods fail so many students?" },
          { speaker: "Host Beta", text: "Alpha, it comes down to the illusion of competence. When you highlight a book or re-read it, it feels familiar. Your brain tricks you into thinking you've mastered it." },
          { speaker: "Host Alpha", text: "Ah, yes! The golden highlighter trap! It looks beautiful, but your brain is basically asleep while you highlight. How does active recall beat that?" },
          { speaker: "Host Beta", text: "Active recall forces the brain to retrieve information from scratch. It builds stronger, more permanent pathways. Quizzes and flashcards simulate this beautifully." },
          { speaker: "Host Alpha", text: "Incredible. It's like working out a muscle, you have to lift the weight, not just look at it! That is what StudyVerse AI stands for." }
        ]
      };
      return res.json({ podcast: mockPodcast });
    }

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptMessage,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            segments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  speaker: { type: Type.STRING },
                  text: { type: Type.STRING }
                },
                required: ["speaker", "text"]
              }
            }
          },
          required: ["title", "summary", "segments"]
        }
      }
    });

    const text = response.text || "{}";
    const podcastData = JSON.parse(text);
    res.json({ podcast: podcastData });
  } catch (error: any) {
    console.error("Error in /api/generate-podcast:", error);
    res.status(500).json({ error: error.message || "Failed to generate podcast" });
  }
});

// Configure Vite middleware or production static handlers
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[StudyVerse Server] Listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
