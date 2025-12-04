import { useState, useEffect } from 'react'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { addSetToExercise } from '../store/slices/trainingsSlice'
import Modal from './Modal'
import '../styles/ios.css'

function AddSetModal({ trainingId, exerciseId, isOpen, onClose }) {
  const dispatch = useAppDispatch()
  const { exercises } = useAppSelector((state) => state.exercises)
  const { categories } = useAppSelector((state) => state.exercises)
  
  const exercise = exercises.find(e => e.id === exerciseId)
  const category = exercise ? categories.find(c => c.id === exercise.categoryId) : null
  const exerciseType = category?.type || 'cardio'

  const [setFormData, setSetFormData] = useState({
    distance: '',
    calories: '',
    duration: '',
    reps: '',
    weight: '',
    sets: '',
  })

  useEffect(() => {
    if (isOpen) {
      setSetFormData({
        distance: '',
        calories: '',
        duration: '',
        reps: '',
        weight: '',
        sets: '',
      })
    }
  }, [isOpen])

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (exerciseType === 'cardio') {
      dispatch(addSetToExercise({
        trainingId,
        exerciseId,
        setData: {
          distance: setFormData.distance || null,
          calories: setFormData.calories || null,
          duration: setFormData.duration || null,
        }
      }))
    } else {
      dispatch(addSetToExercise({
        trainingId,
        exerciseId,
        setData: {
          reps: setFormData.reps || null,
          weight: setFormData.weight || null,
        }
      }))
    }
    
    onClose()
  }

  const getExerciseName = () => {
    return exercise ? exercise.name : 'Неизвестно'
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Добавить подход: ${getExerciseName()}`}
    >
      <form onSubmit={handleSubmit}>
        {exerciseType === 'cardio' ? (
          <div className="set-fields-vertical">
            <div className="ios-form-group">
              <label htmlFor="distance" className="ios-form-label">Расстояние (км)</label>
              <input
                type="number"
                id="distance"
                value={setFormData.distance}
                onChange={(e) => setSetFormData({ ...setFormData, distance: e.target.value })}
                min="0"
                step="0.1"
                placeholder="0.0"
                className="ios-form-input"
              />
            </div>
            <div className="ios-form-group">
              <label htmlFor="calories" className="ios-form-label">Калории</label>
              <input
                type="number"
                id="calories"
                value={setFormData.calories}
                onChange={(e) => setSetFormData({ ...setFormData, calories: e.target.value })}
                min="0"
                placeholder="0"
                className="ios-form-input"
              />
            </div>
            <div className="ios-form-group">
              <label htmlFor="duration" className="ios-form-label">Время (мин)</label>
              <input
                type="number"
                id="duration"
                value={setFormData.duration}
                onChange={(e) => setSetFormData({ ...setFormData, duration: e.target.value })}
                min="0"
                placeholder="0"
                className="ios-form-input"
              />
            </div>
          </div>
        ) : (
          <div className="set-fields-vertical">
            <div className="ios-form-group">
              <label htmlFor="reps" className="ios-form-label">Повторения</label>
              <input
                type="number"
                id="reps"
                value={setFormData.reps}
                onChange={(e) => setSetFormData({ ...setFormData, reps: e.target.value })}
                min="0"
                placeholder="0"
                className="ios-form-input"
              />
            </div>
            <div className="ios-form-group">
              <label htmlFor="weight" className="ios-form-label">Вес (кг)</label>
              <input
                type="number"
                id="weight"
                value={setFormData.weight}
                onChange={(e) => setSetFormData({ ...setFormData, weight: e.target.value })}
                min="0"
                step="0.5"
                placeholder="0.0"
                className="ios-form-input"
              />
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button type="submit" className="ios-button ios-button-primary" style={{ flex: 1 }}>
            Добавить подход
          </button>
          <button
            type="button"
            className="ios-button ios-button-secondary"
            onClick={onClose}
            style={{ flex: 1 }}
          >
            Отмена
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default AddSetModal

