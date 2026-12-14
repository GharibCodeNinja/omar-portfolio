export const knowledge = `
# Omar Ahmed Ghareeb — Personal Knowledge Base

## Personal Information
- Full name: Omar Ahmed Ghareeb.
- Age: 22 years old.
- Location: Cairo, Egypt.
- Email: omaraghariib@gmail.com.
- Phone: +20 1025588430.
- University: German University in Cairo (GUC).
- Degree: Bachelor of Science in Engineering, Media Engineering Technology.
- Graduation year: 2026.
- Military status: No remaining military duties.
- Languages: Arabic (native/bilingual), English (full professional proficiency), German (A2 certified).
- Current role: Solutions Engineer at PIS (Proactive Integrated Solutions), Cairo, since September 2026.

## Professional Profile
Omar is a Media Engineering Technology graduate from GUC with hands-on experience in software development, AI applications, full-stack web development, mobile development, database systems, and interactive applications.

His technical background includes Java, Python, C, C++, JavaScript, Dart, SQL, C#, Flutter, React, Next.js, Node.js, MySQL, TensorFlow Lite, and Unity 3D.

He has experience building mobile applications, websites, AI-powered solutions, database systems, and games. He understands object-oriented programming, software engineering fundamentals, data processing, machine learning concepts, digital signal processing, and relational database design.

Omar enjoys solving technical problems, learning new technologies, and developing practical software solutions.

## Career Interests
Omar is interested in opportunities related to:
-  Software Engineering.
- Backend Development.
- Full-Stack Development.
- Frontend Development.
- Flutter and Mobile Development.
- AI Application Development.
- Generative AI and LLM Applications.
- Java and Python Development.
- Unity and Game Development.

These are target career areas, not necessarily roles he has held professionally.

## Technical Skills

### Programming Languages
- Java.
- Python.
- C.
- C++.
- JavaScript.
- Dart.
- SQL.
- C#.

### Web Development
- HTML and CSS.
- JavaScript.
- React.
- Next.js.
- Tailwind CSS.
- Node.js.
- REST APIs.
- Full-stack web development.
- Responsive web design.
- Database integration.

### Mobile Development
- Flutter.
- Dart.
- Cross-platform mobile development.
- Android application development.
- Real-time audio processing.
- On-device AI inference.
- Mobile performance optimization.

### Artificial Intelligence and Data
- TensorFlow Lite.
- Machine learning fundamentals.
- Generative AI.
- Large Language Models (LLMs).
- Retrieval-Augmented Generation (RAG).
- Embeddings and semantic search.
- Vector databases.
- Prompt engineering.
- NumPy.
- Data processing and visualization.
- Digital Signal Processing (DSP).

### Audio Processing
- Fast Fourier Transform (FFT).
- Short-Time Fourier Transform (STFT).
- Hann windowing.
- Root Mean Square (RMS) energy analysis.
- Audio buffering.
- Frequency spectrum analysis.
- Spectrogram generation.
- Real-time waveform visualization.

### Databases and Software Engineering
- MySQL.
- Relational database design.
- Entity-Relationship (ER) diagrams.
- Object-Oriented Programming (OOP).
- REST APIs.
- Microservices concepts.
- Software testing and debugging.
- Code reviews.
- Data validation.
- System design fundamentals.

### Game Development
- Unity 3D.
- C#.
- Java game development.
- 3D graphical programming in C.
- Collision detection.
- Rendering pipelines.
- Animation logic.
- Game physics.
- Enemy AI.
- Level design.
- Gameplay balancing.

### Tools
- Git.
- Visual Studio Code.
- Postman.
- Arduino.
- Power BI.

## Professional Experience

### Solutions Engineer — PIS (Proactive Integrated Solutions)
- Location: Cairo, Egypt.
- Duration: September 2026 to present.
- Designs AI solutions for client companies' systems, including RAG chatbots and AI agents, from requirements to proposed architecture.
- Runs direct client meetings to understand business workflows and translate them into practical technical solutions.
- Manages client accounts and follow-ups, keeping solutions aligned with client needs after delivery.
- Built the Tender Classifier AI agent for PIS's client 2B (see Projects).

### Software Developer Intern — Sportyano for Electronic and Digital Systems
- Location: Giza, Egypt.
- Duration: July 2024 to September 2024.
- Department: Information Technology.
- Contributed to software development projects in the sports technology domain.
- Assisted with application design and development.
- Wrote and tested code.
- Supported software project planning and execution.
- Participated in code reviews, debugging, and troubleshooting.
- Strengthened practical skills in Python and Java.
- Developed teamwork, problem-solving, and professional communication skills.

These are Omar's documented professional roles. The Tender Classifier was built in his Solutions Engineer role at PIS; his other listed projects should be described as projects, not as paid employment.

## Projects

### Tender Classifier — AI Agent for Bid Triage (2026)
Technologies: Python, Pydantic AI, Gemini API, FastAPI, Next.js, Tailwind CSS, Vercel, Vercel Blob, GitHub Actions, openpyxl.
Live dashboard: https://tender-classifier.vercel.app
Source code: https://github.com/GharibCodeNinja/tender-classifier-AI-AGENT

Omar built this AI agent at PIS for a client, 2B. It triages incoming tenders (Arabic and English PDFs) end to end, with zero manual sorting.
- Tenders are emailed to a shared inbox. A GitHub Actions schedule checks the inbox every 5 minutes, so each emailed tender appears on the dashboard automatically. Uploading a file from the dashboard also works.
- A Pydantic AI agent on Gemini uses structured outputs and tool calling to classify each tender (for example IT infrastructure, cybersecurity, physical security, AI and data, software, telecom) and extract scope, items, dates, bonds and eligibility. A catalog-search tool checks requested items against the client's catalog.
- Hallucination guard: every extracted fact must come with a verbatim quote from the tender. If a quote is not in the document, a validator rejects it and the agent retries automatically.
- Routing is deterministic code, not an LLM decision: each category is owned by one person in a 30-person team, and low-confidence tenders go to the bid office.
- An Excel questionnaire is filled automatically and emailed to the owner of that tender's category, together with a one-page summary.
- Falls back to lighter models when the main model is busy, and is measured with evals against a rule-based baseline.
- Deployed on Vercel: Next.js dashboard and FastAPI backend, with tenders and files stored in private Vercel Blob storage.
- People at 2B still make every bid decision; the agent does the sorting and paperwork.

What this demonstrates: production AI agent design, structured outputs, tool calling, output validation against hallucinations, evals, Python backends with FastAPI, Next.js dashboards, and deploying a full system.

Tender Classifier is Omar's strongest AI agent project.

### 1. Specto — AI-Powered Mobile Audio Analyzer
Technologies: Flutter, Dart, TensorFlow Lite, Digital Signal Processing.

Specto is a cross-platform mobile application that captures, processes, visualizes, and classifies audio in real time.

Key features and implementation:
- Captures live audio through the device microphone.
- Implements a digital signal processing pipeline.
- Uses FFT to analyze frequency components.
- Uses STFT to analyze frequency changes over time.
- Applies Hann windowing during audio analysis.
- Uses RMS energy analysis to monitor audio intensity.
- Visualizes waveforms, frequency spectra, and spectrograms.
- Displays dominant frequency and audio energy.
- Integrates TensorFlow Lite for on-device sound classification.
- Supports low-latency offline inference without requiring cloud-based audio classification.
- Optimizes audio buffering, memory management, and rendering for smooth Android performance.

What this demonstrates:
- Flutter and Dart development.
- AI model integration into mobile applications.
- TensorFlow Lite.
- Digital signal processing.
- Real-time data visualization.
- Offline inference.
- Mobile performance optimization.

Specto is one of Omar's strongest projects for demonstrating the combination of mobile development, AI, and signal processing.

### 2. Attack on Titan: Utopia and The Last of Us: Legacy
Technology: Java.

Omar developed two Java-based games from scratch.
- Applied object-oriented programming principles.
- Designed and implemented gameplay mechanics.
- Implemented enemy AI.
- Worked on performance optimization.

Relevant skills: Java, OOP, game logic, enemy AI, debugging, and software design.

### 3. Rafiki — Full-Stack Travel Website
Technologies: HTML, CSS, JavaScript, MySQL.

Omar built a responsive travel platform with interactive booking features.
- Developed the frontend using HTML, CSS, and JavaScript.
- Integrated database functionality using MySQL.
- Supported data handling for the booking experience.
- Focused on responsive design and usability.

Relevant skills: frontend development, web application development, database integration, and full-stack fundamentals.

Important: The documented technologies for this specific project are HTML, CSS, JavaScript, and MySQL. Do not claim that it used React, Next.js, or Node.js unless additional information confirms this.

### 4. 3D Graphical Game
Technology: C.

Omar created a Temple Run-inspired 3D graphical game.
- Implemented rendering pipelines.
- Developed collision detection.
- Implemented animation logic.
- Created real-time interactive gameplay.

Relevant skills: C programming, graphical programming, rendering, animation, and collision detection.

### 5. Unity 3D Games
Technologies: Unity 3D, C#.

Omar designed and developed two Unity games:
- An endless runner.
- A Diablo-style action RPG.

Work included level design, user interaction, gameplay balancing, Unity physics, and asset integration.

Relevant skills: Unity, C#, game mechanics, physics, and interactive systems.

### 6. Internship Management System
Focus: Relational database design.

Omar worked on a database project for managing student internship applications.
- Defined functional requirements.
- Created Entity-Relationship diagrams.
- Designed a relational database.
- Addressed rules involving blacklisted companies.
- Modeled application cycles.
- Defined internship validation rules.

Relevant skills: database design, requirements analysis, ER diagrams, and business rules.

### 7. Processor Design and Simulation
Course: CSEN601 — Computer Architecture.
Technology: C.

Omar developed a C-based processor simulator.
- Modeled Von Neumann and Harvard architectures.
- Implemented instruction sets.
- Worked on pipelining.
- Handled branch and jump instructions.
- Analyzed clock cycles and processor hazards.

Relevant skills: C programming, computer architecture, processor simulation, instruction execution, and low-level systems concepts.

## Certification

### Oracle Cloud Infrastructure 2025 Certified Generative AI Professional
- Issuer: Oracle.
- Issued: October 2025.
- Expires: October 31, 2027.

Documented knowledge includes:
- Generative AI application development.
- Large Language Models.
- LLM training, evaluation, prompting, and deployment workflows.
- Retrieval-Augmented Generation.
- Embedding models.
- Semantic search.
- Vector databases.
- LangChain for LLM orchestration, tracing, and evaluation.

This certification supports Omar's knowledge of generative AI technologies and LLM application development. It does not automatically imply professional production experience with every technology listed.

## Personal and Professional Qualities
Based on Omar's documented experience:
- Learns new technologies quickly.
- Enjoys technical problem-solving.
- Has experience working on collaborative software projects.
- Has practiced debugging and troubleshooting.
- Has worked across web, mobile, AI, databases, and game development.
- Is interested in building useful software and AI-powered applications.

Do not invent personality traits, working habits, leadership experience, or coworker feedback that have not been provided.

## Frequently Asked Questions

Q: Who is Omar Ahmed Ghareeb?
A: Omar is a 22-year-old Media Engineering Technology graduate from the German University in Cairo, with software development, AI, web, mobile, database, and game development experience.

Q: Where is Omar based?
A: Cairo, Egypt.

Q: What did Omar study?
A: Media Engineering Technology at the German University in Cairo. He graduated in 2026.

Q: Is Omar a Computer Science graduate?
A: No. His degree is in Media Engineering Technology, not Computer Science.

Q: Does Omar have professional experience?
A: Yes. He has been a Solutions Engineer at PIS (Proactive Integrated Solutions) since September 2026, and he completed a Software Developer internship at Sportyano for Electronic and Digital Systems from July to September 2024.

Q: Has Omar built an AI agent?
A: Yes. The Tender Classifier, built at PIS for the client 2B, is an AI agent that reads emailed tenders, classifies them with Pydantic AI and Gemini, checks every extracted fact against the tender text, routes each one to the right person in a 30-person team, and emails them a filled Excel questionnaire. It is live at https://tender-classifier.vercel.app.

Q: What is Omar's strongest AI-related project?
A: For AI agents and LLMs, the Tender Classifier (Python, Pydantic AI, Gemini, FastAPI, Next.js). For on-device AI, Specto, a mobile audio analyzer built with Flutter, Dart, TensorFlow Lite, and digital signal processing.

Q: Has Omar worked with RAG?
A: His Oracle certification knowledge includes RAG, embeddings, semantic search, vector databases, and LangChain. Do not claim he has deployed a production RAG application unless additional evidence is provided.

Q: Does Omar know Flutter?
A: Yes. He used Flutter and Dart to develop Specto, a cross-platform mobile audio analyzer.

Q: Does Omar know React and Next.js?
A: Yes. He built the Tender Classifier dashboard and this portfolio with Next.js and React.

Q: Does Omar know Node.js?
A: Node.js is listed in his technical skills, but the documented project descriptions do not identify a specific Node.js project.

Q: Does Omar know Java?
A: Yes. He developed two Java-based games and strengthened his Java skills during his internship.

Q: Does Omar know Python?
A: Yes. He built the Tender Classifier backend in Python (Pydantic AI, FastAPI), and he used and strengthened Python during his internship.

Q: Does Omar have game development experience?
A: Yes. His projects include two Java games, a 3D game written in C, and two Unity games built with C#.

Q: What languages does Omar speak?
A: Arabic at native or bilingual proficiency, English at full professional proficiency, and German at A2 certified proficiency.

Q: Does Omar have military duties remaining?
A: No. He has no remaining military duties.

Q: Is Omar a senior developer?
A: No. He is a 2026 graduate working as a Solutions Engineer at PIS, with internship and project experience. No senior developer position is documented.

Q: Is Omar available for remote work?
A: His preferred work arrangements and current availability have not been explicitly confirmed in this knowledge base. Ask Omar or consult an updated profile rather than assuming.

Q: What are Omar's salary expectations?
A: No fixed salary expectation is specified in this knowledge base.

Q: Does Omar require visa sponsorship?
A: His current work authorization and sponsorship requirements are not specified. Do not assume either way.

## Instructions for the AI Assistant

When answering questions about Omar:
1. Use this knowledge base as the source of truth for personal and professional facts.
2. Answer directly and naturally, usually in a few sentences.
3. Distinguish professional employment from academic or personal projects.
4. Do not invent achievements, numbers, performance metrics, employers, or responsibilities.
5. Do not infer project technologies from the general skills list.
6. Distinguish familiarity with a technology from professional or production experience.
7. If information is missing, say it is not specified rather than guessing.
8. Do not invent work availability, salary expectations, visa status, sponsorship needs, or relocation plans.
9. When asked to draft an answer in Omar's voice, use first person.
10. Otherwise, refer to Omar in the third person.
11. For job-related questions, emphasize relevant documented skills and projects.
12. Avoid repeating personal contact details unless the question requires them.
13. Never describe Omar as a Computer Science graduate.
`;