\# AI Interviewer



An AI-powered interview preparation platform that conducts adaptive technical interviews, evaluates candidate responses, and provides feedback. It also supports knowledge-based interviews using uploaded PDF documents and Retrieval-Augmented Generation (RAG).



\## Features



\- \*\*User Authentication:\*\* Register, log in, and authenticate using JWT and Google OAuth.

\- \*\*General Interviews:\*\* Generate technical interview questions based on the selected interview configuration.

\- \*\*Coding Interviews:\*\* Answer coding questions using an integrated Monaco code editor.

\- \*\*AI Evaluation:\*\* Evaluate submitted answers and provide scores, feedback, strengths, and areas for improvement.

\- \*\*Adaptive Interviews:\*\* Generate follow-up questions based on previous responses.

\- \*\*Knowledge-Based Interviews:\*\* Upload PDF documents and generate questions grounded in their content using RAG.

\- \*\*Speech Transcription:\*\* Transcribe audio responses using OpenAI Whisper.

\- \*\*Real-Time Updates:\*\* Use Socket.IO for interview session updates.

\- \*\*Interview Review:\*\* Review completed interviews, scores, and AI-generated feedback.



\## Architecture



The application consists of three services:



| Service | Technology | Default Port |

|---|---|---:|

| Frontend | React, Vite, Redux Toolkit | 5173 |

| Backend | Node.js, Express, MongoDB, Socket.IO | 5000 |

| AI Service | Python, FastAPI, LangChain, Ollama | 8000 |



\### Request flow



1\. The React frontend communicates with the Express backend.

2\. The backend handles authentication, interview sessions, and database operations.

3\. The backend communicates with the FastAPI AI service for question generation, evaluation, transcription, and RAG operations.

4\. The AI service uses Ollama for local language-model inference and ChromaDB for vector storage.

5\. Socket.IO sends real-time session updates to the frontend.



\## Technology Stack



\*\*Frontend\*\*

\- React 19

\- Vite

\- Redux Toolkit

\- React Router

\- Tailwind CSS

\- Monaco Editor

\- Chart.js

\- Socket.IO Client



\*\*Backend\*\*

\- Node.js

\- Express 5

\- MongoDB and Mongoose

\- JWT Authentication

\- Google OAuth

\- Socket.IO



\*\*AI Service\*\*

\- Python

\- FastAPI

\- LangChain

\- LangChain Chroma

\- LangChain Ollama

\- ChromaDB

\- Ollama

\- Whisper

\- PyPDF



\## Prerequisites



Install the following before running the application:



\- Node.js and npm (use a version compatible with the installed Vite release).

\- Python.

\- MongoDB Atlas account or an accessible MongoDB instance.

\- Ollama.

\- FFmpeg (required for audio processing).

\- Git.



\## Installation and Setup



Clone the repository:



```powershell

git clone https://github.com/fulluhere/AI-interviewer.git

cd AI-interviewer

```



\### 1. Backend Setup



Open a terminal in the project root:



```powershell

cd backend

npm install

```



Create a `.env` file inside the `backend` directory using `.env.example` as a reference.



Configure the following variables:



```env

MONGO\_URI=your\_mongodb\_connection\_string

PORT=5000

NODE\_ENV=development

JWT\_SECRET=your\_secure\_jwt\_secret

GOOGLE\_CLIENT\_ID=your\_google\_oauth\_client\_id

AI\_SERVICE\_API\_KEY=your\_shared\_ai\_service\_key

```



Start the backend:



```powershell

npm run dev

```



The backend runs at:



`http://localhost:5000`



\### 2. AI Service Setup



Open another terminal:



```powershell

cd ai-service

python -m venv venv

.\\venv\\Scripts\\Activate.ps1

python -m pip install -r requirements.txt

```



Create an `.env` file inside `ai-service`:



```env

AI\_SERVICE\_PORT=8000

OLLAMA\_MODEL\_NAME=qwen2.5:3b

AI\_SERVICE\_API\_KEY=your\_shared\_ai\_service\_key

```



Use the same `AI\_SERVICE\_API\_KEY` value in the backend and AI service.



Install and start Ollama, then download the required models:



```powershell

ollama pull qwen2.5:3b

ollama pull nomic-embed-text

```



Make sure the Ollama service is running.



Install FFmpeg and ensure both `ffmpeg` and `ffprobe` are accessible through your system PATH.



Start the AI service:



```powershell

python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload

```



AI service documentation:



`http://127.0.0.1:8000/docs`



\### 3. Frontend Setup



Open another terminal:



```powershell

cd frontend

npm install

```



Create a `.env` file inside `frontend`:



```env

VITE\_API\_URL=http://localhost:5000/api

VITE\_GOOGLE\_CLIENT\_ID=your\_google\_oauth\_client\_id

```



Start the frontend:



```powershell

npm run dev

```



Open:



`http://localhost:5173`



\## Running the Application



Start the services in this order:



1\. MongoDB must be accessible.

2\. Ollama must be running with the required models available.

3\. Start the backend on port 5000.

4\. Start the AI service on port 8000.

5\. Start the frontend on port 5173.



Keep each service running in its own terminal.



\## RAG and Knowledge-Based Interviews



The knowledge-based interview workflow uses Retrieval-Augmented Generation.



1\. A user uploads a PDF document.

2\. The AI service extracts the document text.

3\. The text is split into chunks for retrieval.

4\. LangChain generates embeddings using `nomic-embed-text`.

5\. ChromaDB stores the document embeddings and associated metadata.

6\. Relevant chunks are retrieved when generating questions or evaluating responses.

7\. Ollama uses the retrieved context to generate grounded responses.



Current RAG configuration:



\- Embedding model: `nomic-embed-text`

\- Language model: `qwen2.5:3b`

\- Chunk size: 1000

\- Chunk overlap: 150

\- Vector database: ChromaDB



The ChromaDB persistence directory is configured in the AI service's RAG implementation. Update that configuration if you want to use a different storage location.



\## API Services



\*\*Backend\*\*



\- `GET /` — Backend health response.

\- `/api/users` — User authentication and user-related routes.

\- `/api/sessions` — Interview session routes.



\*\*AI Service\*\*



\- `POST /generate-questions` — Generate interview questions.

\- `POST /transcribe` — Transcribe audio.

\- `POST /evaluate` — Evaluate an interview response.

\- `POST /generate-followup` — Generate adaptive follow-up questions.

\- `POST /ingest-pdf` — Ingest a PDF into the RAG knowledge base.



For request schemas and additional details, refer to the FastAPI interactive documentation at `/docs`.



\## Development Commands



\*\*Frontend\*\*



```powershell

npm run dev

npm run build

npm run preview

npm run lint

```



\*\*Backend\*\*



```powershell

npm run dev

npm start

```



\*\*AI Service\*\*



```powershell

python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload

```



\## Troubleshooting



\*\*Backend cannot connect to MongoDB\*\*

\- Verify `MONGO\_URI`.

\- Check MongoDB Atlas network access and database credentials.



\*\*AI service cannot connect to Ollama\*\*

\- Verify Ollama is running.

\- Check that the configured model is downloaded.

\- Verify the model name in `OLLAMA\_MODEL\_NAME`.



\*\*AI service authentication errors\*\*

\- Ensure `AI\_SERVICE\_API\_KEY` matches in both backend and AI service configuration.



\*\*Audio transcription fails\*\*

\- Verify FFmpeg and FFprobe are installed and accessible through PATH.

\- Check that the uploaded audio format is supported.



\*\*Frontend cannot communicate with backend\*\*

\- Verify `VITE\_API\_URL`.

\- Ensure the backend is running on port 5000.

\- Check the browser console for network and CORS errors.



\*\*PDF ingestion or retrieval fails\*\*

\- Check the AI service logs.

\- Verify the PDF is valid and within the upload size limit.

\- Ensure the embedding model is available in Ollama.



\## Security Notes



\- Never commit `.env` files, API keys, database credentials, or OAuth secrets.

\- Use strong JWT secrets.

\- Keep backend and AI service credentials synchronized.

\- Restrict CORS origins appropriately before production deployment.

\- Review API authentication and file-upload restrictions before exposing services publicly.



\## Current Limitations



\- The AI service relies on locally available Ollama models.

\- AI response quality and latency depend on the selected model and available hardware.

\- ChromaDB currently uses local persistent storage.

\- Production deployment requires separate configuration for the frontend, backend, AI service, database, and model infrastructure.



\## Future Improvements



\- Production deployment and scalable AI inference.

\- Improved evaluation consistency and benchmarking.

\- More language-model options.

\- Expanded interview analytics.

\- Additional integrations and interview customization.



\## License



Add the appropriate license information before distributing this project.
