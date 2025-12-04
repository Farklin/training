import { useState, useEffect } from 'react'
import '../styles/ios.css'

function ExerciseForm({ exercise, categories, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    type: 'cardio',
  })

  useEffect(() => {
    if (exercise) {
      setFormData({
        name: exercise.name || '',
        categoryId: exercise.categoryId || '',
        type: exercise.type || 'cardio',
      })
    } else {
      // Устанавливаем первую категорию по умолчанию
      if (categories.length > 0) {
        const defaultCategory = categories.find(c => c.type === 'cardio') || categories[0]
        setFormData({
          name: '',
          categoryId: defaultCategory.id,
          type: defaultCategory.type || 'cardio',
        })
      }
    }
  }, [exercise, categories])

  const handleCategoryChange = (categoryId) => {
    const category = categories.find(c => c.id === categoryId)
    setFormData({
      name: formData.name,
      categoryId,
      type: category?.type || 'cardio',
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      name: formData.name,
      categoryId: formData.categoryId,
      type: formData.type,
    })
  }

  const selectedCategory = categories.find(c => c.id === formData.categoryId)
  const exerciseType = selectedCategory?.type || formData.type

  return (
    <form onSubmit={handleSubmit}>
      <div className="ios-form-group">
        <label htmlFor="name" className="ios-form-label">Название упражнения</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          placeholder="Например: Бег, Жим лежа, Приседания"
          className="ios-form-input"
        />
      </div>

      <div className="ios-form-group">
        <label htmlFor="categoryId" className="ios-form-label">Категория</label>
        <select
          id="categoryId"
          name="categoryId"
          value={formData.categoryId}
          onChange={(e) => handleCategoryChange(e.target.value)}
          required
          className="ios-form-select"
        >
          <option value="">Выберите категорию</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="ios-card" style={{ background: 'var(--ios-background)', marginBottom: '1.5rem' }}>
        {exerciseType === 'cardio' && (
          <p className="ios-text-secondary" style={{ margin: 0 }}>
            💡 При добавлении в тренировку будут доступны поля: расстояние (км), калории, время (мин)
          </p>
        )}
        {exerciseType === 'strength' && (
          <p className="ios-text-secondary" style={{ margin: 0 }}>
            💡 При добавлении в тренировку будут доступны поля: повторения, вес (кг), подходы
          </p>
        )}
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <button type="submit" className="ios-button ios-button-primary" style={{ flex: 1 }}>
          {exercise ? 'Сохранить' : 'Добавить'}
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

export default ExerciseForm
