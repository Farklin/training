import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { addTraining } from '../store/slices/trainingsSlice'
import Modal from '../components/Modal'
import TrainingForm from '../components/TrainingForm'
import '../styles/ios.css'

export default function TrainingList() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { trainings, loading, error } = useAppSelector((state) => state.trainings)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleOpenModal = () => {
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
  }

  const handleFormSubmit = (formData) => {
    dispatch(addTraining(formData))
    handleCloseModal()
  }

  const handleTrainingClick = (trainingId) => {
    navigate(`/training/${trainingId}`)
  }

  return (
    <div className="ios-page">
      <div className="ios-header">
        <div className="ios-header-content">
          <h1>Тренировки</h1>
          <button className="ios-button ios-button-icon ios-button-primary" onClick={handleOpenModal} title="Добавить тренировку">
            +
          </button>
        </div>
      </div>

      <div className="ios-content">
        {error && <div className="ios-button ios-button-danger" style={{ width: '100%', marginBottom: '1rem' }}>{error}</div>}
        {loading && <div className="ios-empty-state"><p>Загрузка...</p></div>}

        {trainings.length === 0 && (
          <div className="ios-empty-state">
            <p>У вас пока нет тренировок</p>
            <p className="ios-empty-state-subtitle">Добавьте первую тренировку</p>
          </div>
        )}

        <div className="ios-list">
          {[...trainings].sort((a, b) => {
            // Сортировка по дате тренировки (не по дате создания)
            const dateA = a.date ? new Date(a.date).getTime() : 0
            const dateB = b.date ? new Date(b.date).getTime() : 0
            return dateB - dateA // Сначала новые (по убыванию)
          }).map((training) => (
            <div
              key={training.id}
              className="ios-card ios-card-clickable"
              onClick={() => handleTrainingClick(training.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div className="ios-list-item-content">
                <h2 className="ios-title">
                  {training.date && new Date(training.date).toLocaleDateString('ru-RU', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long'
                  })}
                </h2>
                {training.exercises && training.exercises.length > 0 && (
                  <p className="ios-subtitle">
                    {training.exercises.length} {training.exercises.length === 1 ? 'упражнение' : 'упражнений'}
                  </p>
                )}
              </div>
              <div className="ios-list-item-arrow">›</div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Новая тренировка"
      >
        <TrainingForm
          training={null}
          onSubmit={handleFormSubmit}
          onCancel={handleCloseModal}
        />
      </Modal>
    </div>
  )
}
