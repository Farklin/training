import { useParams, useNavigate } from 'react-router-dom'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { deleteTraining, deleteSet, removeExerciseFromTraining } from '../store/slices/trainingsSlice'
import AddExerciseToTraining from '../components/AddExerciseToTraining'
import AddSetModal from '../components/AddSetModal'
import { useState } from 'react'
import '../styles/ios.css'

export default function TrainingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { trainings } = useAppSelector((state) => state.trainings)
  const { exercises } = useAppSelector((state) => state.exercises)
  const { categories } = useAppSelector((state) => state.exercises)
  const [isAddExerciseModalOpen, setIsAddExerciseModalOpen] = useState(false)
  const [isAddSetModalOpen, setIsAddSetModalOpen] = useState(false)
  const [addingSetToExerciseId, setAddingSetToExerciseId] = useState(null)

  const training = trainings.find(t => t.id === id)

  if (!training) {
    return (
      <div className="ios-page">
        <div className="ios-content">
          <div className="ios-card">
            <p className="ios-text">Тренировка не найдена</p>
            <button onClick={() => navigate('/training-list')} className="ios-button ios-button-primary" style={{ marginTop: '1rem', width: '100%' }}>
              Вернуться к списку
            </button>
          </div>
        </div>
      </div>
    )
  }

  const handleAddExercise = () => {
    setIsAddExerciseModalOpen(true)
  }

  const handleCloseAddExerciseModal = () => {
    setIsAddExerciseModalOpen(false)
  }

  const handleCloseAddSetModal = () => {
    setIsAddSetModalOpen(false)
    setAddingSetToExerciseId(null)
  }

  const getExerciseName = (exerciseId) => {
    const exercise = exercises.find(e => e.id === exerciseId)
    return exercise ? exercise.name : 'Неизвестно'
  }

  const getExerciseType = (exerciseId) => {
    const exercise = exercises.find(e => e.id === exerciseId)
    if (!exercise) return 'cardio'
    const category = categories.find(c => c.id === exercise.categoryId)
    return category ? category.type : 'cardio'
  }

  const handleAddSet = (exerciseId) => {
    setAddingSetToExerciseId(exerciseId)
    setIsAddSetModalOpen(true)
  }

  const handleDeleteSet = (exerciseId, setId) => {
    if (window.confirm('Удалить этот подход?')) {
      dispatch(deleteSet({ trainingId: training.id, exerciseId, setId }))
    }
  }

  const handleRemoveExercise = (exerciseId) => {
    if (window.confirm('Удалить это упражнение из тренировки?')) {
      dispatch(removeExerciseFromTraining({ trainingId: training.id, exerciseId }))
    }
  }

  const handleDeleteTraining = () => {
    if (window.confirm('Вы уверены, что хотите удалить эту тренировку?')) {
      dispatch(deleteTraining(training.id))
      navigate('/training-list')
    }
  }

  return (
    <div className="ios-page">
      <div className="ios-header">
        <div className="ios-header-content">
          <button className="ios-button ios-button-secondary" onClick={() => navigate('/training-list')} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
            ← Назад
          </button>
          <h1 style={{ flex: 1, textAlign: 'center', fontSize: '1.25rem' }}>
            {training.date && new Date(training.date).toLocaleDateString('ru-RU', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </h1>
          <button className="ios-button ios-button-danger" onClick={handleDeleteTraining} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
            Удалить
          </button>
        </div>
      </div>

      <div className="ios-content" style={{ paddingBottom: '5rem' }}>
        {training.exercises && training.exercises.length > 0 ? (
          <div className="ios-list">
            {training.exercises.map((trainingExercise) => {
              const exerciseType = getExerciseType(trainingExercise.exerciseId)
              return (
                <div key={trainingExercise.exerciseId} className="ios-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '0.5px solid var(--ios-separator)' }}>
                    <h2 className="ios-title">{getExerciseName(trainingExercise.exerciseId)}</h2>
                    <button
                      className="ios-button ios-button-danger"
                      style={{ padding: '0.5rem', minWidth: 'auto' }}
                      onClick={() => handleRemoveExercise(trainingExercise.exerciseId)}
                      title="Удалить упражнение"
                    >
                      ✕
                    </button>
                  </div>

                  {trainingExercise.sets && trainingExercise.sets.length > 0 ? (
                    <div className="ios-list" style={{ marginBottom: '1rem', gap: '0.75rem' }}>
                      {trainingExercise.sets.map((set, index) => (
                        <div key={set.id} style={{ background: 'var(--ios-background)', borderRadius: '12px', padding: '1rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                            <span className="ios-metric-label">Подход {index + 1}</span>
                            <button
                              className="ios-button ios-button-secondary"
                              style={{ padding: '0.25rem', minWidth: 'auto', fontSize: '1rem' }}
                              onClick={() => handleDeleteSet(trainingExercise.exerciseId, set.id)}
                              title="Удалить подход"
                            >
                              🗑️
                            </button>
                          </div>
                          <div className="ios-metrics">
                            {exerciseType === 'cardio' ? (
                              <>
                                {set.distance && (
                                  <div className="ios-metric">
                                    <span className="ios-metric-label">Расстояние</span>
                                    <span className="ios-metric-value">{set.distance} км</span>
                                  </div>
                                )}
                                {set.calories && (
                                  <div className="ios-metric">
                                    <span className="ios-metric-label">Калории</span>
                                    <span className="ios-metric-value">{set.calories} ккал</span>
                                  </div>
                                )}
                                {set.duration && (
                                  <div className="ios-metric">
                                    <span className="ios-metric-label">Время</span>
                                    <span className="ios-metric-value">{set.duration} мин</span>
                                  </div>
                                )}
                              </>
                            ) : (
                              <>
                                {set.reps && (
                                  <div className="ios-metric">
                                    <span className="ios-metric-label">Повторения</span>
                                    <span className="ios-metric-value">{set.reps}</span>
                                  </div>
                                )}
                                {set.weight && (
                                  <div className="ios-metric">
                                    <span className="ios-metric-label">Вес</span>
                                    <span className="ios-metric-value">{set.weight} кг</span>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="ios-text-secondary" style={{ textAlign: 'center', padding: '1rem', margin: 0 }}>Нет подходов</p>
                  )}

                  <button
                    className="ios-button ios-button-secondary"
                    style={{ width: '100%' }}
                    onClick={() => handleAddSet(trainingExercise.exerciseId)}
                  >
                    + Добавить подход
                  </button>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="ios-empty-state">
            <p>Нет упражнений в этой тренировке</p>
          </div>
        )}

        <button className="ios-button ios-button-primary ios-button-fab" onClick={handleAddExercise}>
          + Добавить упражнение
        </button>
      </div>

      {training.id && (
        <>
          <AddExerciseToTraining
            trainingId={training.id}
            isOpen={isAddExerciseModalOpen}
            onClose={handleCloseAddExerciseModal}
          />
          {addingSetToExerciseId && (
            <AddSetModal
              trainingId={training.id}
              exerciseId={addingSetToExerciseId}
              isOpen={isAddSetModalOpen}
              onClose={handleCloseAddSetModal}
            />
          )}
        </>
      )}
    </div>
  )
}

