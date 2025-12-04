import { useState, useEffect } from 'react'
import '../styles/ios.css'

function CategoryForm({ category, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'cardio',
  })

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || '',
        type: category.type || 'cardio',
      })
    }
  }, [category])

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="ios-form-group">
        <label htmlFor="name" className="ios-form-label">Название категории</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          placeholder="Например: Кардио, Силовые"
          className="ios-form-input"
        />
      </div>

      <div className="ios-form-group">
        <label htmlFor="type" className="ios-form-label">Тип упражнений</label>
        <select
          id="type"
          name="type"
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          required
          className="ios-form-select"
        >
          <option value="cardio">Кардио (расстояние, калории, время)</option>
          <option value="strength">Силовые (количество, вес, подходы)</option>
        </select>
      </div>

      <div className="ios-card" style={{ background: 'var(--ios-background)', marginBottom: '1.5rem' }}>
        {formData.type === 'cardio' && (
          <p className="ios-text-secondary" style={{ margin: 0 }}>
            💡 Для кардио упражнений доступны поля: расстояние (км), калории, время (мин)
          </p>
        )}
        {formData.type === 'strength' && (
          <p className="ios-text-secondary" style={{ margin: 0 }}>
            💡 Для силовых упражнений доступны поля: повторения, вес (кг), подходы
          </p>
        )}
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <button type="submit" className="ios-button ios-button-primary" style={{ flex: 1 }}>
          {category ? 'Сохранить' : 'Добавить'}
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

export default CategoryForm

