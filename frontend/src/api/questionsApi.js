import api from './authApi'

export const generateQuestions = (formData) =>
  api.post('/questions/generate', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })