import { createSlice } from '@reduxjs/toolkit'

// Загрузка данных из localStorage
const loadTrainingsFromStorage = () => {
  try {
    const stored = localStorage.getItem('trening-trainings')
    if (stored) {
      const trainings = JSON.parse(stored)
      // Миграция: добавляем поле exercises для старых тренировок
      return trainings.map(training => ({
        ...training,
        exercises: training.exercises || []
      }))
    }
  } catch (err) {
    console.error('Ошибка загрузки тренировок из localStorage:', err)
  }
  return []
}

const initialState = {
  trainings: loadTrainingsFromStorage(), // Тренировки: { id, date, exercises: [{ exerciseId, sets: [...] }] }
  loading: false,
  error: null,
}

const trainingsSlice = createSlice({
  name: 'trainings',
  initialState,
  reducers: {
    addTraining: (state, action) => {
      const newTraining = {
        id: Date.now().toString(),
        date: action.payload.date,
        exercises: [], // Массив упражнений с подходами
        createdAt: new Date().toISOString(),
      }
      state.trainings.push(newTraining)
    },
    updateTraining: (state, action) => {
      const { id, ...updates } = action.payload
      const index = state.trainings.findIndex((t) => t.id === id)
      if (index !== -1) {
        state.trainings[index] = {
          ...state.trainings[index],
          date: updates.date || state.trainings[index].date,
          exercises: updates.exercises !== undefined ? updates.exercises : state.trainings[index].exercises,
          updatedAt: new Date().toISOString(),
        }
      }
    },
    addExerciseToTraining: (state, action) => {
      const { trainingId, exerciseId } = action.payload
      const training = state.trainings.find((t) => t.id === trainingId)
      if (training) {
        // Инициализируем exercises, если его нет (для старых тренировок)
        if (!training.exercises) {
          training.exercises = []
        }
        const existingExercise = training.exercises.find((e) => e.exerciseId === exerciseId)
        if (!existingExercise) {
          training.exercises.push({
            exerciseId,
            sets: [],
          })
        }
      }
    },
    addSetToExercise: (state, action) => {
      const { trainingId, exerciseId, setData } = action.payload
      const training = state.trainings.find((t) => t.id === trainingId)
      if (training) {
        // Инициализируем exercises, если его нет
        if (!training.exercises) {
          training.exercises = []
        }
        const exercise = training.exercises.find((e) => e.exerciseId === exerciseId)
        if (exercise) {
          // Инициализируем sets, если его нет
          if (!exercise.sets) {
            exercise.sets = []
          }
          exercise.sets.push({
            id: Date.now().toString(),
            ...setData,
            createdAt: new Date().toISOString(),
          })
        }
      }
    },
    updateSet: (state, action) => {
      const { trainingId, exerciseId, setId, setData } = action.payload
      const training = state.trainings.find((t) => t.id === trainingId)
      if (training && training.exercises) {
        const exercise = training.exercises.find((e) => e.exerciseId === exerciseId)
        if (exercise && exercise.sets) {
          const set = exercise.sets.find((s) => s.id === setId)
          if (set) {
            Object.assign(set, setData, { updatedAt: new Date().toISOString() })
          }
        }
      }
    },
    deleteSet: (state, action) => {
      const { trainingId, exerciseId, setId } = action.payload
      const training = state.trainings.find((t) => t.id === trainingId)
      if (training && training.exercises) {
        const exercise = training.exercises.find((e) => e.exerciseId === exerciseId)
        if (exercise && exercise.sets) {
          exercise.sets = exercise.sets.filter((s) => s.id !== setId)
        }
      }
    },
    removeExerciseFromTraining: (state, action) => {
      const { trainingId, exerciseId } = action.payload
      const training = state.trainings.find((t) => t.id === trainingId)
      if (training) {
        if (!training.exercises) {
          training.exercises = []
        }
        training.exercises = training.exercises.filter((e) => e.exerciseId !== exerciseId)
      }
    },
    deleteTraining: (state, action) => {
      state.trainings = state.trainings.filter((t) => t.id !== action.payload)
    },
    setTrainings: (state, action) => {
      state.trainings = action.payload
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },
  },
})

export const {
  addTraining,
  updateTraining,
  deleteTraining,
  addExerciseToTraining,
  addSetToExercise,
  updateSet,
  deleteSet,
  removeExerciseFromTraining,
  setTrainings,
  setLoading,
  setError,
} = trainingsSlice.actions

export default trainingsSlice.reducer


