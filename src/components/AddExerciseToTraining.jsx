import { useState, useMemo } from 'react'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { addExerciseToTraining } from '../store/slices/trainingsSlice'
import Modal from './Modal'
import '../styles/ios.css'

function AddExerciseToTraining({ trainingId, isOpen, onClose }) {
  const dispatch = useAppDispatch()
  const { exercises } = useAppSelector((state) => state.exercises)
  const { categories } = useAppSelector((state) => state.exercises)
  const { trainings } = useAppSelector((state) => state.trainings)
  
  const training = trainings.find(t => t.id === trainingId)
  const [searchQuery, setSearchQuery] = useState('')

  const trainingExercises = training?.exercises || []
  const availableExercises = exercises.filter(e => 
    !trainingExercises.some(te => te.exerciseId === e.id)
  )

  // Фильтрация и группировка упражнений
  const filteredExercisesByCategory = useMemo(() => {
    const filtered = availableExercises.filter(exercise => {
      if (!searchQuery.trim()) return true
      const exerciseName = exercise.name.toLowerCase()
      const category = categories.find(c => c.id === exercise.categoryId)
      const categoryName = category?.name.toLowerCase() || ''
      const query = searchQuery.toLowerCase()
      return exerciseName.includes(query) || categoryName.includes(query)
    })

    // Группировка по категориям
    const grouped = {}
    filtered.forEach(exercise => {
      const category = categories.find(c => c.id === exercise.categoryId)
      const categoryId = category?.id || 'unknown'
      const categoryName = category?.name || 'Без категории'
      
      if (!grouped[categoryId]) {
        grouped[categoryId] = {
          category: category || { id: categoryId, name: categoryName, type: 'cardio' },
          exercises: []
        }
      }
      grouped[categoryId].exercises.push(exercise)
    })

    return Object.values(grouped).sort((a, b) => 
      a.category.name.localeCompare(b.category.name)
    )
  }, [availableExercises, categories, searchQuery])

  const handleExerciseClick = (exerciseId) => {
    dispatch(addExerciseToTraining({ trainingId, exerciseId }))
    setSearchQuery('')
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Добавить упражнение"
    >
      <div>
        {/* Поле поиска */}
        <div style={{ marginBottom: '1rem', position: 'relative' }}>
          <input
            type="text"
            placeholder="Поиск упражнений..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ios-form-input"
            style={{ paddingLeft: '2.5rem', width: '100%' }}
          />
          <span style={{ 
            position: 'absolute', 
            left: '1rem', 
            top: '50%', 
            transform: 'translateY(-50%)',
            color: 'var(--ios-gray)',
            pointerEvents: 'none',
            fontSize: '1rem'
          }}>
            🔍
          </span>
        </div>

        {availableExercises.length === 0 && (
          <div className="ios-card" style={{ background: 'var(--ios-background)', marginBottom: '1rem' }}>
            <p className="ios-text-secondary" style={{ margin: 0, textAlign: 'center' }}>
              Все упражнения уже добавлены в тренировку
            </p>
          </div>
        )}

        {availableExercises.length > 0 && filteredExercisesByCategory.length === 0 && (
          <div className="ios-card" style={{ background: 'var(--ios-background)', marginBottom: '1rem' }}>
            <p className="ios-text-secondary" style={{ margin: 0, textAlign: 'center' }}>
              Ничего не найдено
            </p>
          </div>
        )}

        {/* Список упражнений, сгруппированных по категориям */}
        <div style={{ maxHeight: '400px', overflowY: 'auto', marginBottom: '1rem' }}>
          {filteredExercisesByCategory.map(({ category, exercises: categoryExercises }) => (
            <div key={category.id} style={{ marginBottom: '1.5rem' }}>
              <h3 
                className="ios-title" 
                style={{ 
                  marginBottom: '0.75rem', 
                  fontSize: 'var(--ios-font-size-base)',
                  fontWeight: 600,
                  color: 'var(--ios-gray)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                {category.name} ({categoryExercises.length})
              </h3>
              <div className="ios-list">
                {categoryExercises.map((exercise) => (
                  <div
                    key={exercise.id}
                    className="ios-card ios-card-clickable"
                    onClick={() => handleExerciseClick(exercise.id)}
                    style={{ 
                      cursor: 'pointer',
                      transition: 'background-color 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div className="ios-list-item-content">
                      <h4 className="ios-title" style={{ fontSize: 'var(--ios-font-size-base)', margin: 0 }}>
                        {exercise.name}
                      </h4>
                      <span className="ios-badge" style={{ marginTop: '0.25rem', display: 'inline-block' }}>
                        {category.type === 'cardio' ? '🏃 Кардио' : '💪 Силовое'}
                      </span>
                    </div>
                    <div className="ios-list-item-arrow">›</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="ios-button ios-button-secondary"
          onClick={onClose}
          style={{ width: '100%' }}
        >
          Отмена
        </button>
      </div>
    </Modal>
  )
}

export default AddExerciseToTraining
