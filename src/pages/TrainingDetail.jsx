import { useParams, useNavigate } from 'react-router-dom'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { deleteTraining, deleteSet, removeExerciseFromTraining } from '../store/slices/trainingsSlice'
import AddExerciseToTraining from '../components/AddExerciseToTraining'
import AddSetModal from '../components/AddSetModal'
import { useState, useEffect, useMemo } from 'react'
import { HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi'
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
  // Состояние для отслеживания свернутых/развернутых подходов
  // Формат: { [exerciseId]: { [setId]: boolean } }
  const [expandedSets, setExpandedSets] = useState({})
  // Состояние для отслеживания свайпа
  const [swipedSetId, setSwipedSetId] = useState(null)
  const [swipeStartX, setSwipeStartX] = useState(null)
  const [swipeCurrentX, setSwipeCurrentX] = useState(null)

  const training = trainings.find(t => t.id === id)

  // Создаем ключ для отслеживания изменений в подходах
  const setsKey = useMemo(() => {
    if (!training || !training.exercises) return ''
    return training.exercises.map(ex => {
      const sets = ex.sets || []
      return `${ex.exerciseId}:${sets.length}:${sets.map(s => s.id).join(',')}`
    }).join('|')
  }, [training])

  // При загрузке и изменении sets все подходы свернуты
  useEffect(() => {
    if (!training || !training.exercises) return

    const newExpandedSets = {}
    
    training.exercises.forEach((trainingExercise) => {
      if (trainingExercise.sets && trainingExercise.sets.length > 0) {
        const exerciseId = trainingExercise.exerciseId
        const sets = trainingExercise.sets
        
        // Все подходы свернуты по умолчанию
        sets.forEach((set) => {
          if (!newExpandedSets[exerciseId]) {
            newExpandedSets[exerciseId] = {}
          }
          newExpandedSets[exerciseId][set.id] = false
        })
      }
    })

    setExpandedSets(newExpandedSets)
  }, [setsKey, training])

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
    dispatch(deleteSet({ trainingId: training.id, exerciseId, setId }))
    setSwipedSetId(null)
  }

  const handleSwipeStart = (e, setId) => {
    const touch = e.touches[0]
    setSwipeStartX(touch.clientX)
    setSwipeCurrentX(touch.clientX)
    setSwipedSetId(setId)
  }

  const handleSwipeMove = (e) => {
    if (swipeStartX === null) return
    const touch = e.touches[0]
    setSwipeCurrentX(touch.clientX)
  }

  const handleSwipeEnd = () => {
    if (swipeStartX === null) return
    
    const diff = swipeStartX - swipeCurrentX
    // Если свайп влево больше 80px, показываем кнопку удаления
    if (diff > 80) {
      // Оставляем строку открытой
    } else {
      // Возвращаем на место
      setSwipedSetId(null)
    }
    
    setSwipeStartX(null)
    setSwipeCurrentX(null)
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

  const isSetExpanded = (exerciseId, setId) => {
    // По умолчанию подход свернут
    return expandedSets[exerciseId]?.[setId] === true
  }

  // Проверяем, все ли подходы в упражнении развернуты
  const areAllSetsExpanded = (exerciseId, sets) => {
    if (!sets || sets.length === 0) return false
    return sets.every(set => isSetExpanded(exerciseId, set.id))
  }

  // Сворачиваем/разворачиваем все подходы в упражнении
  const toggleAllSets = (exerciseId, sets) => {
    if (!sets || sets.length === 0) return
    
    const allExpanded = areAllSetsExpanded(exerciseId, sets)
    const newState = {}
    
    sets.forEach(set => {
      if (!newState[exerciseId]) {
        newState[exerciseId] = {}
      }
      // Если все развернуты - сворачиваем все, иначе разворачиваем все
      newState[exerciseId][set.id] = !allExpanded
    })
    
    setExpandedSets(prev => ({
      ...prev,
      ...newState
    }))
  }

  return (
    <div className="ios-page">
      <div className="ios-header">
        <div className="ios-header-content">
          <button className="ios-button ios-button-secondary" onClick={() => navigate('/training-list')} style={{ padding: '0.4rem 0.6rem', fontSize: '0.75rem' }}>
            ←
          </button>
          <h1 style={{ flex: 1, textAlign: 'center', fontSize: '0.9rem', fontWeight: 500 }}>
            {training.date && new Date(training.date).toLocaleDateString('ru-RU', {
              day: 'numeric',
              month: 'short'
            })}
          </h1>
          <button className="ios-button ios-button-danger" onClick={handleDeleteTraining} style={{ padding: '0.4rem 0.6rem', fontSize: '0.75rem' }}>
            ✕
          </button>
        </div>
      </div>

      <div className="ios-content" style={{ paddingBottom: '5rem' }}>
        {training.exercises && training.exercises.length > 0 ? (
          <div className="ios-list">
            {training.exercises.map((trainingExercise) => {
              const exerciseType = getExerciseType(trainingExercise.exerciseId)
              return (
                <div key={trainingExercise.exerciseId} className="ios-card" style={{ padding: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', paddingBottom: '0.5rem', borderBottom: '0.5px solid var(--ios-separator)' }}>
                    <div 
                      style={{ 
                        flex: 1, 
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        cursor: 'pointer'
                      }}
                      onClick={() => {
                        if (trainingExercise.sets && trainingExercise.sets.length > 0) {
                          toggleAllSets(trainingExercise.exerciseId, trainingExercise.sets)
                        }
                      }}
                    >
                      <h2 
                        className="ios-title" 
                        style={{ 
                          fontSize: 'var(--ios-font-size-base)', 
                          fontWeight: 500, 
                          margin: 0
                        }}
                      >
                        {getExerciseName(trainingExercise.exerciseId)}
                      </h2>
                      {trainingExercise.sets && trainingExercise.sets.length > 0 && (
                        <span style={{ display: 'flex', alignItems: 'center', color: '#8e8e93', userSelect: 'none' }}>
                          {areAllSetsExpanded(trainingExercise.exerciseId, trainingExercise.sets) ? (
                            <HiOutlineEye size={16} />
                          ) : (
                            <HiOutlineEyeOff size={16} />
                          )}
                        </span>
                      )}
                    </div>
                    <button
                      className="ios-button ios-button-danger"
                      style={{ padding: '0.3rem 0.5rem', minWidth: 'auto', fontSize: '0.75rem' }}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemoveExercise(trainingExercise.exerciseId)
                      }}
                      title="Удалить"
                    >
                      ✕
                    </button>
                  </div>

                  {(() => {
                    const isExpanded = trainingExercise.sets && trainingExercise.sets.length > 0
                      ? areAllSetsExpanded(trainingExercise.exerciseId, trainingExercise.sets)
                      : expandedSets[trainingExercise.exerciseId] && Object.values(expandedSets[trainingExercise.exerciseId]).some(v => v === true)
                    
                    if (!isExpanded) return null
                    
                    if (trainingExercise.sets && trainingExercise.sets.length > 0) {
                      return (
                        <div style={{ marginBottom: '0.5rem', overflowX: 'auto' }}>
                          <div style={{ 
                            background: 'var(--ios-background)',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            fontSize: 'var(--ios-font-size-small)'
                          }}>
                            {/* Заголовок таблицы */}
                            <div style={{ 
                              display: 'flex',
                              background: 'var(--ios-separator)',
                              borderBottom: '1px solid var(--ios-separator)',
                              fontSize: 'var(--ios-font-size-small)',
                              fontWeight: 600,
                              color: 'var(--ios-gray)'
                            }}>
                              <div style={{ padding: '0.4rem 0.5rem', flex: '0 0 30px' }}>#</div>
                              {exerciseType === 'cardio' ? (
                                <>
                                  <div style={{ padding: '0.4rem 0.5rem', flex: '1 1 auto' }}>Дист.</div>
                                  <div style={{ padding: '0.4rem 0.5rem', flex: '1 1 auto' }}>Ккал</div>
                                  <div style={{ padding: '0.4rem 0.5rem', flex: '1 1 auto' }}>Мин</div>
                                </>
                              ) : (
                                <>
                                  <div style={{ padding: '0.4rem 0.5rem', flex: '1 1 auto' }}>Повт.</div>
                                  <div style={{ padding: '0.4rem 0.5rem', flex: '1 1 auto' }}>Вес</div>
                                </>
                              )}
                            </div>
                            {/* Строки с подходами */}
                            {trainingExercise.sets.map((set, index) => {
                              const isSwiped = swipedSetId === set.id
                              const swipeOffset = isSwiped && swipeStartX !== null && swipeCurrentX !== null
                                ? Math.max(-80, Math.min(0, swipeCurrentX - swipeStartX))
                                : isSwiped ? -80 : 0
                              
                              return (
                                <div
                                  key={set.id}
                                  style={{
                                    position: 'relative',
                                    overflow: 'hidden',
                                    borderBottom: index < trainingExercise.sets.length - 1 ? '1px solid var(--ios-separator)' : 'none'
                                  }}
                                >
                                  <div
                                    style={{
                                      display: 'flex',
                                      position: 'relative',
                                      transition: swipeStartX === null ? 'transform 0.3s ease' : 'none',
                                      transform: `translateX(${swipeOffset}px)`,
                                      background: 'var(--ios-background)'
                                    }}
                                    onTouchStart={(e) => handleSwipeStart(e, set.id)}
                                    onTouchMove={handleSwipeMove}
                                    onTouchEnd={handleSwipeEnd}
                                  >
                                    <div style={{ 
                                      display: 'flex', 
                                      width: '100%',
                                      minWidth: 0
                                    }}>
                                      <div style={{ 
                                        padding: '0.4rem 0.5rem',
                                        fontSize: 'var(--ios-font-size-small)',
                                        color: 'var(--ios-text)',
                                        flex: '0 0 30px'
                                      }}>{index + 1}</div>
                                      {exerciseType === 'cardio' ? (
                                        <>
                                          <div style={{ 
                                            padding: '0.4rem 0.5rem',
                                            fontSize: 'var(--ios-font-size-small)',
                                            color: 'var(--ios-text)',
                                            flex: '1 1 auto'
                                          }}>{set.distance ? `${set.distance}` : '-'}</div>
                                          <div style={{ 
                                            padding: '0.4rem 0.5rem',
                                            fontSize: 'var(--ios-font-size-small)',
                                            color: 'var(--ios-text)',
                                            flex: '1 1 auto'
                                          }}>{set.calories || '-'}</div>
                                          <div style={{ 
                                            padding: '0.4rem 0.5rem',
                                            fontSize: 'var(--ios-font-size-small)',
                                            color: 'var(--ios-text)',
                                            flex: '1 1 auto'
                                          }}>{set.duration || '-'}</div>
                                        </>
                                      ) : (
                                        <>
                                          <div style={{ 
                                            padding: '0.4rem 0.5rem',
                                            fontSize: 'var(--ios-font-size-small)',
                                            color: 'var(--ios-text)',
                                            flex: '1 1 auto'
                                          }}>{set.reps || '-'}</div>
                                          <div style={{ 
                                            padding: '0.4rem 0.5rem',
                                            fontSize: 'var(--ios-font-size-small)',
                                            color: 'var(--ios-text)',
                                            flex: '1 1 auto'
                                          }}>{set.weight ? `${set.weight}` : '-'}</div>
                                        </>
                                      )}
                                    </div>
                                    <div style={{
                                      position: 'absolute',
                                      right: 0,
                                      top: 0,
                                      bottom: 0,
                                      width: '80px',
                                      background: '#ff3b30',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      transform: `translateX(${80 + swipeOffset}px)`,
                                      transition: swipeStartX === null ? 'transform 0.3s ease' : 'none'
                                    }}>
                                      <button
                                        onClick={() => handleDeleteSet(trainingExercise.exerciseId, set.id)}
                                        style={{
                                          background: 'transparent',
                                          border: 'none',
                                          color: 'white',
                                          fontSize: '1rem',
                                          padding: '0.5rem',
                                          cursor: 'pointer'
                                        }}
                                      >
                                        🗑️
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )
                    } else {
                      return (
                        <p className="ios-text-secondary" style={{ textAlign: 'center', padding: '0.5rem', margin: 0, fontSize: 'var(--ios-font-size-small)' }}>Нет подходов</p>
                      )
                    }
                  })()}

                  <button
                    className="ios-button ios-button-secondary"
                    style={{ 
                      width: '100%', 
                      padding: '0.4rem',
                      fontSize: 'var(--ios-font-size-small)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.3rem'
                    }}
                    onClick={() => handleAddSet(trainingExercise.exerciseId)}
                  >
                    <span style={{ fontSize: '1rem' }}>+</span>
                    <span>Подход</span>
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

