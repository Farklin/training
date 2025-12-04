import { createSlice } from '@reduxjs/toolkit'

// Загрузка данных из localStorage
const loadExercisesFromStorage = () => {
  try {
    const stored = localStorage.getItem('trening-exercises')
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (err) {
    console.error('Ошибка загрузки упражнений из localStorage:', err)
  }
  return []
}

const loadCategoriesFromStorage = () => {
  try {
    const stored = localStorage.getItem('trening-categories')
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (err) {
    console.error('Ошибка загрузки категорий из localStorage:', err)
  }
  return [
    { id: '1', name: 'Кардио', type: 'cardio' },
    { id: '2', name: 'Силовые', type: 'strength' },
  ]
}

const initialState = {
  exercises: loadExercisesFromStorage(), // Справочник упражнений: { id, name, categoryId, type }
  categories: loadCategoriesFromStorage(), // Категории: { id, name, type }
  loading: false,
  error: null,
}

const exercisesSlice = createSlice({
  name: 'exercises',
  initialState,
  reducers: {
    addExercise: (state, action) => {
      const newExercise = {
        id: Date.now().toString(),
        name: action.payload.name,
        categoryId: action.payload.categoryId,
        type: action.payload.type, // cardio или strength
        createdAt: new Date().toISOString(),
      }
      state.exercises.push(newExercise)
    },
    updateExercise: (state, action) => {
      const { id, ...updates } = action.payload
      const index = state.exercises.findIndex((e) => e.id === id)
      if (index !== -1) {
        state.exercises[index] = {
          ...state.exercises[index],
          name: updates.name || state.exercises[index].name,
          categoryId: updates.categoryId || state.exercises[index].categoryId,
          type: updates.type || state.exercises[index].type,
          updatedAt: new Date().toISOString(),
        }
      }
    },
    deleteExercise: (state, action) => {
      state.exercises = state.exercises.filter((e) => e.id !== action.payload)
    },
    addCategory: (state, action) => {
      const newCategory = {
        id: Date.now().toString(),
        ...action.payload,
        createdAt: new Date().toISOString(),
      }
      state.categories.push(newCategory)
    },
    updateCategory: (state, action) => {
      const { id, ...updates } = action.payload
      const index = state.categories.findIndex((c) => c.id === id)
      if (index !== -1) {
        state.categories[index] = {
          ...state.categories[index],
          ...updates,
          updatedAt: new Date().toISOString(),
        }
      }
    },
    deleteCategory: (state, action) => {
      // Не удаляем категорию, если есть упражнения в этой категории
      const hasExercises = state.exercises.some((e) => e.categoryId === action.payload)
      if (!hasExercises) {
        state.categories = state.categories.filter((c) => c.id !== action.payload)
      }
    },
    setExercises: (state, action) => {
      state.exercises = action.payload
    },
    setCategories: (state, action) => {
      state.categories = action.payload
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
  addExercise,
  updateExercise,
  deleteExercise,
  addCategory,
  updateCategory,
  deleteCategory,
  setExercises,
  setCategories,
  setLoading,
  setError,
} = exercisesSlice.actions

export default exercisesSlice.reducer

