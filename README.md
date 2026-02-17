# 🎯 Trivia Chat Game — Developer Documentation

AI-powered conversational trivia game built using **Next.js**, **Mastra**, **OpenRouter**, and **AI SDK React UI**.

This document explains the **system architecture**, **agent workflow**, and **streaming pipeline** used in the application.

---

## 📌 Overview

The Trivia Chat Game is a conversational AI application where trivia gameplay is driven by an AI agent. The system uses:

* **Mastra** for AI agent orchestration and workflow control
* **OpenRouter** for LLM routing
* **AI SDK React** for streaming UI responses
* **Next.js App Router** as frontend and API layer

The application follows a **streaming-first architecture**, enabling real-time AI responses during gameplay.

---

## 🏗️ Architecture Overview

### High-Level Architecture

```
┌──────────────────────┐
│      React UI         │
│   (AI SDK Components) │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│   Next.js API Layer   │
│   (Route Handlers)    │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│        Mastra         │
│  Agent + Workflow     │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│      OpenRouter       │
│   Model Routing       │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│      LLM Provider     │
└──────────────────────┘
```

---

## 🧠 Core Components

### 1️⃣ Frontend (Next.js + AI SDK React)

Responsibilities:

* Render chat interface
* Maintain conversation state
* Stream responses from backend
* Display trivia questions and answers

Key features:

* Streaming UI updates
* Token-by-token rendering
* Chat-based interaction model

---

### 2️⃣ Next.js API Layer

Acts as the bridge between UI and AI backend.

Responsibilities:

* Receive chat messages
* Forward requests to Mastra workflows
* Handle streaming responses
* Return AI streams to frontend

Typical flow:

```
Client → /api/chat → Mastra Agent → Stream Response
```

---

### 3️⃣ Mastra Agent Layer

Mastra manages the game logic and AI orchestration.

Responsibilities:

* Trivia question generation
* Answer validation
* Game progression logic
* Prompt orchestration
* Context management

Example responsibilities inside agent:

* Maintain trivia state
* Score tracking
* Difficulty control
* Conversation memory

---

### 4️⃣ OpenRouter Integration

OpenRouter provides:

* Model abstraction layer
* Multi-model support
* Cost and performance flexibility
* Vendor independence

Mastra sends prompts to OpenRouter, which routes requests to the configured LLM.

---

## 🔄 Streaming Pipeline

The system uses a **full streaming pipeline** for low-latency responses.

```
User Input
     │
     ▼
AI SDK useChat()
     │
     ▼
Next.js API Route
     │
     ▼
Mastra Agent Execution
     │
     ▼
OpenRouter LLM Stream
     │
     ▼
AI SDK Stream Response
     │
     ▼
React UI Rendering
```

### Streaming Benefits

* Faster perceived response time
* Natural conversational experience
* Reduced UI blocking
* Progressive rendering

---

## 📂 Project Structure

```
.
├── app/
│   ├── page.tsx            # Trivia chat UI
│   ├── api/
│   │   └── chat/route.ts   # Streaming AI endpoint
│
├── mastra/
│   ├── agents/             # Trivia agents
│   ├── workflows/          # Game workflows
│
├── components/
│   ├── chat/               # Chat UI components
│
├── lib/
│   ├── ai/                 # AI SDK + OpenRouter setup
│
└── README.md
```

---

## ⚙️ Local Development

### Install Dependencies

```bash
npm install
```

### Environment Variables

Create `.env.local`:

```env
OPENROUTER_API_KEY=your_api_key
```

---

### Run Development Server

```bash
npm run dev
```

Open:

```
http://localhost:3000
```

---

## 🧩 Agent Flow (Trivia Lifecycle)

1. User sends message
2. Agent determines intent:

   * Start game
   * Answer question
   * Request next question
3. Agent updates game state
4. Agent generates next trivia prompt
5. Response streamed back to UI

---

## 🧪 Development Notes

* Stateless frontend, state handled in agent workflow
* Streaming handled via AI SDK
* Mastra controls prompt composition
* OpenRouter enables easy model swapping

---

## 🚀 Deployment

Recommended deployment:

* **Frontend + API** → Vercel
* Environment variables configured in deployment platform

```bash
npm run build
npm start
```

---

## 🔮 Future Improvements

* Persistent game sessions
* Leaderboards
* Multiplayer trivia rooms
* Tool-calling for external trivia datasets
* Model-based difficulty adaptation

