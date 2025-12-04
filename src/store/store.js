import { configureStore } from '@reduxjs/toolkit'
import trainingsReducer from './slices/trainingsSlice'
import exercisesReducer from './slices/exercisesSlice'

export const store = configureStore({
  reducer: {
    trainings: trainingsReducer,
    exercises: exercisesReducer,
  },
})

// Подписка на изменения store для сохранения в localStorage
store.subscribe(() => {
  const state = store.getState()
  try {
    localStorage.setItem('trening-trainings', JSON.stringify(state.trainings.trainings))
    localStorage.setItem('trening-exercises', JSON.stringify(state.exercises.exercises))
    localStorage.setItem('trening-categories', JSON.stringify(state.exercises.categories))
  } catch (err) {
    console.error('Ошибка сохранения в localStorage:', err)
  }
})

