export interface SpeakingModel {
  setting: {
    description: string; // Physical context (e.g., office, home)
    atmosphere: string; // Psychological mood (e.g., casual, professional, energetic)
  };
  participants: {
    presenter: string; // Who is speaking/presenting
    audience: string; // Target viewer demographic
  };
  ends: {
    goal: string; // Primary objective (e.g., brand awareness, high conversions)
    outcome: string; // Expected user action
  };
  actSequence: {
    structure: string; // Sequential outline (e.g., Hook -> Problem -> Solution -> CTA)
    keyPoints: string; // Must-include facts or product selling points
  };
  key: {
    tone: string; // Manner of communication (e.g., humorous, urgent, empathetic)
    accent: string; // Dialect style / speed / expression
  };
  instrumentalities: {
    format: string; // e.g., Vertical short-form 9:16, Horizontal YouTube 16:9
    channel: string; // e.g., TikTok, Facebook Reels, Youtube, Website Landing Page
  };
  norms: {
    interaction: string; // Interaction standard (e.g., fast scrolling, comment baiting, high engagement)
    culture: string; // Social or cultural rules respected (e.g., polite, respectful, trend-focused)
  };
  genre: {
    style: string; // Video type (e.g., Review, Interview, Drama Skit, Vlog)
  };
}

export interface GeneratedScript {
  id: string;
  type: string; // Tiktok/Storytelling/Authority
  title: string;
  hook: string;
  body: string;
  callToAction: string;
  visualCues: string; // Guide for video shots, transitions, B-rolls
}

export interface HistoryItem {
  id: string;
  userId: string;
  productName: string;
  targetAudience: string;
  videoGoal: string;
  speakingModel: SpeakingModel;
  generatedPrompt: string;
  scripts: GeneratedScript[];
  selectedScriptIndex: number; // Index of the chosen kịch bản
  createdAt: string; // ISO string or Firebase ServerTimestamp represented as string
}

export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  createdAt: string;
}

export interface FavoriteScript {
  id: string;
  productName: string;
  videoGoal: string;
  targetAudience: string;
  script: GeneratedScript;
  savedAt: string;
}

