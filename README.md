# 🏥 MediAssist AI

An AI-powered healthcare assistant that helps users understand symptoms, medicines, medical reports, and general health questions using Google's Gemini AI.

> ⚠️ Educational purposes only. This application does not provide medical diagnosis or treatment. Always consult a qualified healthcare professional.

---

## ✨ Features

### 🩺 Symptom Checker

* Describe symptoms in natural language
* Possible causes and explanations
* Severity estimation
* Self-care suggestions
* Red flag warnings
* Doctor consultation guidance

### 💊 Medicine Explainer

* Medicine uses
* Common side effects
* Precautions
* Drug interaction awareness
* General safety information

### 📄 Medical Report Analyzer

* Upload medical reports
* AI-generated summaries
* Key findings extraction
* Simplified explanations
* Suggested questions for doctors

### 🖼️ Medical Image Analyzer

* Upload images
* Visual observations
* Possible concerns
* Confidence estimation
* Educational recommendations

### 💬 Health Chat

* Ask general healthcare questions
* Easy-to-understand responses
* Educational medical guidance

### 🚨 Emergency Detection

* Detects critical symptom keywords
* Provides urgent care recommendations
* Highlights warning signs

### 📜 History Tracking

* Stores previous analyses
* Allows users to review past interactions

---

## 🛠️ Tech Stack

### Frontend

* React 19
* TanStack Start
* TypeScript
* Tailwind CSS 4
* Framer Motion

### AI

* Google Gemini API
* Gemini 2.5 Flash Lite

### UI

* Lucide Icons
* Responsive Design
* Mobile Friendly Layout

---

## 🚀 Installation

Clone the repository:

```bash
git clone <repository-url>
cd mediassist-ai
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:8080
```

---

## 📁 Project Structure

```text
src/
├── components/
├── routes/
├── lib/
│   └── ai/
│       └── medi.functions.ts
├── hooks/
├── utils/
└── styles.css
```

---

## 🔒 Disclaimer

MediAssist AI is intended for educational and informational purposes only.

The information provided by this application should not be considered professional medical advice, diagnosis, or treatment.

Always seek guidance from qualified healthcare professionals regarding medical conditions or treatment decisions.

---

## 👨‍💻 Author

Developed as an AI Healthcare Assistant project.
