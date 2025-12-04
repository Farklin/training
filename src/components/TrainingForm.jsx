import { useState, useEffect } from 'react'
import '../styles/ios.css'

function TrainingForm({ training, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
  })

  useEffect(() => {
    if (training) {
      setFormData({
        date: training.date || new Date().toISOString().split('T')[0],
      })
    }
  }, [training])

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="ios-form-group">
        <label htmlFor="date" className="ios-form-label">Дата тренировки</label>
        <input
          type="date"
          id="date"
          name="date"
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          required
          className="ios-form-input"
        />
      </div>
      <div style={{ display: 'flex', gap: '1rem' }}>
        <button type="submit" className="ios-button ios-button-primary" style={{ flex: 1 }}>
          {training ? 'Сохранить' : 'Добавить'}
        </button>
        <button
          type="button"
          className="ios-button ios-button-secondary"
          style={{ flex: 1 }}
          onClick={onCancel}
        >
          Отмена
        </button>
      </div>
    </form>
  )
}

export default TrainingForm

