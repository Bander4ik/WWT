# WinWin Travel - AI Hotel Search Assistant

An intelligent hotel search assistant that uses AI (Groq Llama 3.3 70B) to understand natural language queries and automatically map them to hotel filters.

---

## 🇺🇦 Опис проекту (Ukrainian)

Це тестовий проект для демонстрації можливостей AI у вилученні параметрів пошуку готелів із природної мови. AI розуміє ваші потреби (місто, дати, кількість гостей, зручності) та автоматично налаштовує фільтри.

### Особливості:
- **Розумне вилучення фільтрів**: AI розпізнає понад 40 типів фільтрів (басейн, спа, сніданок, тварини тощо).
- **Обов'язкові поля**: AI просить уточнити місто, дати та кількість гостей, якщо вони не вказані.
- **Двомовність**: AI автоматично визначає мову (UA/EN) і відповідає цією ж мовою.
- **Скасування**: Ви можете попросити AI прибрати раніше вибраний фільтр.

---

## 🇬🇧 Project Description (English)

A proof-of-concept AI assistant for hotel searching. It extracts search parameters from natural language and maps them to a structured filter system.

### Features:
- **Intelligent Filter Extraction**: AI recognizes 40+ filter types.
- **Mandatory Field Clarification**: Ensures Destination, Dates, and Guests are provided.
- **Bilingual Support**: Automatically detects and responds in Ukrainian or English.
- **Filter Deselection**: Supports natural language commands to remove filters.

---

## 🚀 How to Setup & Run (Local Server)

Currently, the project is designed to run on a **local server**.

### 1. Prerequisites
- Node.js installed (for `npx`) OR any simple web server.

### 2. Launching the App
1. Clone this repository or download the files.
2. Open your terminal in the project folder.
3. Run the local server:
   ```bash
   npx serve .
   ```
4. Open your browser at: `http://localhost:3000`

### 3. API Configuration
1. Obtain a free API key from [Groq Console](https://console.groq.com/).
2. Click the **Gear icon (⚙️)** in the application header.
3. Paste your Groq API Key and click **Save**.
4. *Your key is stored locally in your browser's localStorage and is never sent to our servers.*

---

## 🛠 Tech Stack
- **Frontend**: Vanilla HTML5, CSS3, JavaScript.
- **AI Model**: `llama-3.3-70b-versatile` via Groq Cloud API.
- **Design**: Modern UI inspired by WinWin.travel.
