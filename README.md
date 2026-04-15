# MindNest 🌿

MindNest is an emotionally intelligent journaling and conversational AI platform designed as a sanctuary for student mental health. Built for both user wellbeing and rigorous academic AI research, MindNest simultaneously acts as a soothing daily journal companion and a high-clearance multi-model LLM benchmarking environment.

## 🌟 Key Features

### For the Users (Sanctuary)
* **Reflective Journaling**: A safe, distraction-free environment to log daily feelings and thoughts.
* **MindNest AI Companion**: A persistent, context-aware conversational AI that remembers users' last 5 journal entries. It acts as a warm listener, acknowledging feelings and gently suggesting professional counseling if average stress levels trend dangerously high (>7/10).
* **Gamification & Growth**: Users earn XP and level up by logging moods and maintaining daily journaling streaks. 
* **User Feedback Loop**: At the end of journaling sessions, users are asked to rate their actual stress levels to uniquely calibrate AI-detected estimations against real human experience.

### For the Researchers (Level 4 Clearance)
* **Multi-LLM Parallel Analysis**: Every journal entry is simultaneously analyzed in the background by three distinct LLMs (Google Gemini 1.5, Groq/OpenAI-OSS, and Llama 3) for primary emotions, stress levels, cognitive distortions, and trigger isolation.
* **Research Dashboard Matrix**: A secure, email-gated `/admin` dashboard strictly restricted to researchers.
* **Rigorous Custom Metrics**:
  * **Metric 8 (Hallucination Detection)**: A manual scoring interface comparing detected cognitive triggers against what the user actually wrote (preventing dangerous "AI invented" mental health triggers).
  * **Metric 9 (Stress Calibration)**: A matrix capturing Mean Absolute Error (MAE) between the user's self-reported stress and the AI's estimation.
  * **Metric 10 (Breadth & Depth)**: Comparative UI tracking psychological analysis depth among models.
* **Token Efficiency Visualizer**: A rich `Recharts` scatter plot mapping "Insight Density" — calculating exactly how many valid insight specificities each model extracts relative to its output token consumption.
* **CSV Bulk Export**: Download all generated metrics and parsed metadata for local processing and whitepaper formatting.

## 🛠 Tech Stack

* **Framework**: [Next.js](https://nextjs.org/) (React, App Router)
* **Styling**: Tailwind CSS, Framer Motion, customized glassmorphism (UI)
* **Database & Auth**: Google Firebase (Firestore, Authentication)
* **Data Visualization**: Recharts
* **AI Integration**: Google AI Studio (Gemini), Groq API (GPT-OSS, Llama 3)
* **Language**: TypeScript

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have Node.js installed on your machine.
You will also need active API keys for Firebase, Google Gemini, and Groq.

### 2. Environment Variables
Create a `.env.local` file in the root directory and configure the following:

```env
# Firebase Client (Public)
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_firebase_measurement_id

# Firebase Admin (Private)
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
FIREBASE_PRIVATE_KEY="your_firebase_private_key"

# AI Provider Keys
GEMINI_API_KEY=your_google_gemini_api_key
GROQ_API_KEY=your_groq_api_key

# Admin Dashboard Access
NEXT_PUBLIC_ADMIN_EMAIL=your_researcher_email@domain.com
ADMIN_EMAIL=your_researcher_email@domain.com
```

### 3. Installation
Install the required dependencies:
```bash
npm install
```

### 4. Running the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

## 📊 The Backend Analysis Pipeline

When a user submits a journal entry to `/api/analyze`, the text is concurrently piped to three AI endpoints with strict `json_object` enforcement.

The pipeline monitors:
1. **Latency (ms)**: Which model responds the fastest?
2. **Valid JSON integrity**: Did the model perfectly adhere to the complex psychological JSON schema requested, or did it fail/hallucinate structure?
3. **Output Tokens**: Token efficiency recorded natively alongside the payload.

After returning the combined results to Firestore, researchers can log into `/admin` to evaluate, grade, and export the datasets.

## 🤝 Contributing
For updates on analysis configurations, modifying system instructions for the LLMs, or tweaking the `recharts` layouts, see the `/app/api/analyze/route.ts` and `/components/admin` directories respectively.
