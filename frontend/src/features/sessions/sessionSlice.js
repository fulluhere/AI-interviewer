// frontend/src/features/sessions/sessionSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/sessions/`;

const api = axios.create({ baseURL: API_URL })
api.interceptors.request.use((request) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
        request.headers.Authorization = `Bearer ${user.token}`
    }
    return request
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error)
    }
)

const initialState = {
    sessions: [],
    activeSession: null,
    isGenerating: false,
    isError: false,
    isLoading: false,
    isUploadingKnowledgeBase: false,
    uploadedKnowledgeBase: null,
    message: ''
}

export const getSessions = createAsyncThunk('sessions/getAll', async (_, thunkAPI) => {
    try {
        const response = await api.get('/');
        return response.data;
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
})

export const createSession = createAsyncThunk('sessions/create', async (sessionData, thunkAPI) => {
    try {
        const response = await api.post('/', sessionData);
        return response.data;
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
})


export const uploadKnowledgeBase = createAsyncThunk(
    'sessions/uploadKnowledgeBase',
    async ({ file, knowledgeBaseId = null }, thunkAPI) => {
        try {
            const formData = new FormData();

            formData.append('file', file);

            if (knowledgeBaseId) {
                formData.append('knowledge_base_id', knowledgeBaseId);
            }

            const response = await api.post(
                '/knowledge-base/upload',
                formData
            );

            return response.data;
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();

            return thunkAPI.rejectWithValue(message);
        }
    }
)


export const getSessionById = createAsyncThunk('sessions/getOne', async (sessionId, thunkAPI) => {
    try {
        const response = await api.get(`/${sessionId}`);
        return response.data;
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
})

export const deleteSession = createAsyncThunk('sessions/delete', async (sessionId, thunkAPI) => {
    try {
        const response = await api.delete(`/${sessionId}`);
        return response.data.id;
    }
    catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
})

export const submitAnswer = createAsyncThunk('sessions/submitAnswer', async ({ sessionId, formData }, thunkAPI) => {
    try {
        const response = await api.post(`/${sessionId}/submit-answer`, formData);
        return response.data;
    }
    catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
})

export const endSession = createAsyncThunk('sessions/endSession', async (sessionId, thunkAPI) => {
    try {
        const response = await api.post(`/${sessionId}/end`);
        return response.data;
    }
    catch (error) {
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);

    }
})

export const sessionSlice = createSlice({
    name: 'sessions',
    initialState,
    reducers: {
        reset: (state) => {
            state.isError = false;
            state.message = '';
            state.isLoading = false;
            state.isGenerating = false;
        },
        socketUpdateSession: (state, action) => {
            const { sessionId, status, message, session } = action.payload;

            state.message = message;

            if (status === 'QUESTIONS_READY' || status === 'GENERATION_FAILED') {
                state.isGenerating = false;
            }

            if (session && state.activeSession && state.activeSession._id === sessionId) {

                const currentQuestions = state.activeSession.questions || [];

                state.activeSession.questions = session.questions.map((incomingQ, index) => {
                    const currentQ = currentQuestions[index];

                    if (!currentQ) return incomingQ;

                    if (incomingQ.isEvaluated) return incomingQ;

                    if (currentQ.isSubmitted && !incomingQ.isSubmitted) {
                        return {
                            ...incomingQ,
                            isSubmitted: true
                        };
                    }

                    return incomingQ;
                });

                state.activeSession.overallScore = session.overallScore;
                state.activeSession.status = session.status;
                state.activeSession.metrics = session.metrics;
                state.activeSession.endTime = session.endTime;
            }
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(uploadKnowledgeBase.pending, (state) => {
                state.isUploadingKnowledgeBase = true;
                state.isError = false;
                state.message = '';
            })
            .addCase(uploadKnowledgeBase.fulfilled, (state, action) => {
                state.isUploadingKnowledgeBase = false;
                state.uploadedKnowledgeBase = action.payload;
            })
            .addCase(uploadKnowledgeBase.rejected, (state, action) => {
                state.isUploadingKnowledgeBase = false;
                state.isError = true;
                state.message = action.payload || 'PDF upload failed.';
            })
            .addCase(getSessions.pending, (state) => { state.isLoading = true; })
            .addCase(getSessions.fulfilled, (state, action) => {
                state.isLoading = false;
                state.sessions = action.payload;
            })
            .addCase(getSessions.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(createSession.pending, (state) => { state.isLoading = true; state.isGenerating = true; state.activeSession = null; })
            .addCase(createSession.fulfilled, (state) => { state.isLoading = false; })
            .addCase(createSession.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.isGenerating = false;
                state.message = action.payload;
            })
            .addCase(getSessionById.fulfilled, (state, action) => {
                state.activeSession = action.payload;
            })
            .addCase(deleteSession.fulfilled, (state, action) => {
                state.isLoading = false;
                state.sessions = state.sessions.filter(s => s._id !== action.payload);
            })
         
            .addCase(submitAnswer.pending, (state) => {
                // Do NOT set global isLoading here, or it freezes the whole app.
                // We handle button loading locally in the component.
            })
            .addCase(submitAnswer.fulfilled, (state, action) => {
                state.isLoading = false; 

              
                if (action.payload && Array.isArray(action.payload.questions)) {
                    state.activeSession = action.payload;
                }
                
            })
            .addCase(submitAnswer.rejected, (state, action) => {
                state.isError = true;
                state.message = action.payload;
            });
    }
})

export const { reset, socketUpdateSession, setActiveSession } = sessionSlice.actions;
export default sessionSlice.reducer;