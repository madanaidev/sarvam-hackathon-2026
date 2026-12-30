# K-Setu AI

> **AI-powered multilingual learning for every Indian student.**  
> Built for the **Sarvam Year-End Hackathon** using **Next.js** and **Sarvam AI**.  
> **Live Deployment**: [https://ksetuai.pages.dev](https://ksetuai.pages.dev) · **Repo**: [https://github.com/madanaidev/sarvam-hackathon-2026](https://github.com/madanaidev/sarvam-hackathon-2026)

![Sarvam Year-End Hackathon](public/sarvam-hackathon.jpg)

---

## Why K-Setu AI?

Millions of students across India understand concepts far better in their mother tongue, yet most digital study tools are English-first. **K-Setu AI** bridges that gap by turning any topic into:
- **Simple, grade-appropriate explanations** with relatable everyday examples (Class 1–12 & Undergraduate)
- **Instant 5-question practice quizzes** with a separate answer key
- **Natural Indian-language voice support** so students can both **speak their question** and **listen to the full answer**

---

## Key Features

| Feature | Details |
|---|---|
| **Grade-Aware Learning** | Class 1 to Class 12 + Undergraduate |
| **10 Indian Languages** | Hindi, English, Tamil, Telugu, Marathi, Gujarati, Bengali, Kannada, Malayalam, Punjabi |
| **Explain & Quiz Modes** | Clear concept breakdowns or 5-question quizzes with answer keys |
| **Dual Voice Personas** | **Angel (Female)** & **Madan (Male)** powered by Sarvam Bulbul TTS |
| **3-Part Welcome Voice Tour** | Guided hackathon intro (`Angel → Madan → Angel`) with Play, Pause, Resume & Stop |
| **Continuous Voice Input** | Hands-free topic dictation in the selected Indian language (`SpeechRecognition`) |
| **Secure Server-Side Keys** | All Sarvam API calls run through Next.js API routes; `.env.local` is gitignored |

---

## Demo Video & Walkthrough

> **[▶ Watch / Download Demo Video (`public/demo.mp4`)](https://github.com/madanaidev/sarvam-hackathon-2026/raw/main/public/demo.mp4)**

[![Watch K-Setu AI Demo Video](public/sarvam-hackathon.jpg)](https://github.com/madanaidev/sarvam-hackathon-2026/raw/main/public/demo.mp4)

1. Open the app — hear the **Welcome Voice Guide** (`Angel → Madan → Angel`) introducing K-Setu AI for the Sarvam Year-End Hackathon.
2. Select **Class 8**, **Hindi**, **Explain**, and **Angel (Female)**.
3. Click **Speak topic** (or type `photosynthesis`) and click **Start learning**.
4. Click **Listen** to hear the full explanation aloud, and test **Pause / Resume / Stop**.
5. Switch Activity to **Quiz** and **Voice** to **Madan (Male)**, generate a 5-question quiz with answer key, and listen again.

---

## Sarvam AI Integration

1. **Chat Completions (`/api/learn`)**
   - Endpoint: `https://api.sarvam.ai/v1/chat/completions`
   - Model: `SARVAM_MODEL` (default: `sarvam-105b`)
   - Mode-specific system prompts for age-appropriate **Explain** and **Quiz** generation.

2. **Text-to-Speech (`/api/tts`)**
   - Endpoint: `https://api.sarvam.ai/text-to-speech`
   - Model: `SARVAM_TTS_MODEL` (default: `bulbul:v3`)
   - Speakers: `priya` (**Angel — Female**) and `shubh` (**Madan — Male**)
   - Sentence-safe chunking + client-side prefetching for smooth, uninterrupted playback across long answers.

---

## Run Locally

Requires **Node.js 22+** and a **Sarvam AI API key** from [dashboard.sarvam.ai](https://dashboard.sarvam.ai/).

```sh
git clone https://github.com/madanaidev/sarvam-hackathon-2026.git
cd sarvam-hackathon-2026
npm install
cp .env.example .env.local
# Add your SARVAM_API_KEY in .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Hackathon Submission Checklist (9/9)

- [x] **Project name & description**: K-Setu AI — AI-powered multilingual learning for every Indian student
- [x] **Track selection**: Education / Multilingual AI
- [x] **Sarvam AI model / API integration**: `sarvam-105b` (Chat) + `bulbul:v3` (TTS)
- [x] **Working project**: Verified locally end-to-end
- [x] **Public GitHub repository**: https://github.com/madanaidev/sarvam-hackathon-2026
- [x] **README documentation**: Setup, architecture, features, and demo guide
- [x] **2-minute demo video**: Included in [`public/demo.mp4`](public/demo.mp4)
- [x] **Team member names and emails**: Madan Kumawat (`swtumadan@gmail.com`)
- [x] **Live deployment link**: https://ksetuai.pages.dev

---

## Team

- **Madan Kumawat** — `swtumadan@gmail.com`

---

*Built with care for Indian students · Powered by Sarvam AI*
