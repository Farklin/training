import { useState } from 'react'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { addExercise, deleteExercise, updateExercise, addCategory, deleteCategory, updateCategory } from '../store/slices/exercisesSlice'
import Modal from '../components/Modal'
import ExerciseForm from '../components/ExerciseForm'
import CategoryForm from '../components/CategoryForm'
import '../styles/ios.css'

export default function ExercisesList() {
  const dispatch = useAppDispatch()
  const { exercises, categories, loading, error } = useAppSelector((state) => state.exercises)
  const [isExerciseModalOpen, setIsExerciseModalOpen] = useState(false)
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false)
  const [editingExercise, setEditingExercise] = useState(null)
  const [editingCategory, setEditingCategory] = useState(null)

  const handleOpenExerciseModal = () => {
    setEditingExercise(null)
    setIsExerciseModalOpen(true)
  }

  const handleOpenCategoryModal = () => {
    setEditingCategory(null)
    setIsCategoryModalOpen(true)
  }

  const handleCloseExerciseModal = () => {
    setIsExerciseModalOpen(false)
    setEditingExercise(null)
  }

  const handleCloseCategoryModal = () => {
    setIsCategoryModalOpen(false)
    setEditingCategory(null)
  }

  const handleExerciseSubmit = (formData) => {
    if (editingExercise) {
      dispatch(updateExercise({ id: editingExercise.id, ...formData }))
    } else {
      dispatch(addExercise(formData))
    }
    handleCloseExerciseModal()
  }

  const handleCategorySubmit = (formData) => {
    if (editingCategory) {
      dispatch(updateCategory({ id: editingCategory.id, ...formData }))
    } else {
      dispatch(addCategory(formData))
    }
    handleCloseCategoryModal()
  }

  const handleEditExercise = (exercise) => {
    setEditingExercise(exercise)
    setIsExerciseModalOpen(true)
  }

  const handleEditCategory = (category) => {
    setEditingCategory(category)
    setIsCategoryModalOpen(true)
  }

  const handleDeleteExercise = (id) => {
    if (window.confirm('Вы уверены, что хотите удалить это упражнение?')) {
      dispatch(deleteExercise(id))
    }
  }

  const handleDeleteCategory = (id) => {
    if (window.confirm('Вы уверены, что хотите удалить эту категорию?')) {
      dispatch(deleteCategory(id))
    }
  }

  const getCategoryType = (categoryId) => {
    const category = categories.find(c => c.id === categoryId)
    return category ? category.type : 'cardio'
  }

  const exercisesByCategory = categories.map(category => ({
    category,
    exercises: exercises.filter(e => e.categoryId === category.id)
  }))

  return (
    <div className="ios-page">
      <div className="ios-header">
        <div className="ios-header-content">
          <h1>Упражнения</h1>
          <button
            className="ios-button ios-button-icon ios-button-primary"
            onClick={handleOpenCategoryModal}
            title="Добавить категорию"
          >
            +
          </button>
        </div>
      </div>
      <div className="ios-content">
        <div className="ios-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 className="ios-title">Категории</h2>
            <button
              className="ios-button ios-button-secondary"
              onClick={handleOpenCategoryModal}
            >
              + Добавить
            </button>
          </div>

          {error && <div className="ios-button ios-button-danger" style={{ width: '100%', marginBottom: '1rem' }}>{error}</div>}

          {loading && <div className="ios-empty-state"><p>Загрузка...</p></div>}

          <div className="ios-list">
            {categories.map((category) => (
              <div key={category.id} className="ios-list-item">
                <div className="ios-list-item-content">
                  <h3 className="ios-title">{category.name}</h3>
                  <span className="ios-badge" style={{ marginTop: '0.5rem', display: 'inline-block' }}>
                    {category.type === 'cardio' ? '🏃 Кардио' : '💪 Силовые'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className="ios-button ios-button-secondary"
                    style={{ padding: '0.5rem', minWidth: 'auto' }}
                    onClick={() => handleEditCategory(category)}
                    title="Редактировать"
                  >
                    ✏️
                  </button>
                  <button
                    className="ios-button ios-button-danger"
                    style={{ padding: '0.5rem', minWidth: 'auto' }}
                    onClick={() => handleDeleteCategory(category.id)}
                    title="Удалить"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ios-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 className="ios-title">Упражнения</h2>
            <button
              className="ios-button ios-button-secondary"
              onClick={handleOpenExerciseModal}
            >
              + Добавить
            </button>
          </div>

          {exercises.length === 0 && (
            <div className="ios-empty-state">
              <p>У вас пока нет упражнений</p>
              <p className="ios-empty-state-subtitle">Добавьте первое!</p>
            </div>
          )}

          {exercisesByCategory.map(({ category, exercises: categoryExercises }) => (
            categoryExercises.length > 0 && (
              <div key={category.id} style={{ marginBottom: '1.5rem' }}>
                <h3 className="ios-title" style={{ marginBottom: '1rem', color: 'var(--ios-blue)' }}>
                  {category.name} ({categoryExercises.length})
                </h3>
                <div className="ios-list">
                  {categoryExercises.map((exercise) => (
                    <div key={exercise.id} className="ios-list-item">
                      <div className="ios-list-item-content">
                        <h4 className="ios-title" style={{ fontSize: '1rem' }}>{exercise.name}</h4>
                        <span className="ios-badge" style={{ marginTop: '0.5rem', display: 'inline-block' }}>
                          {getCategoryType(exercise.categoryId) === 'cardio' ? '🏃' : '💪'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          className="ios-button ios-button-secondary"
                          style={{ padding: '0.5rem', minWidth: 'auto' }}
                          onClick={() => handleEditExercise(exercise)}
                          title="Редактировать"
                        >
                          ✏️
                        </button>
                        <button
                          className="ios-button ios-button-danger"
                          style={{ padding: '0.5rem', minWidth: 'auto' }}
                          onClick={() => handleDeleteExercise(exercise.id)}
                          title="Удалить"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          ))}
        </div>
      </div>

      <Modal
        isOpen={isExerciseModalOpen}
        onClose={handleCloseExerciseModal}
        title={editingExercise ? 'Редактировать упражнение' : 'Новое упражнение'}
      >
        <ExerciseForm
          exercise={editingExercise}
          categories={categories}
          onSubmit={handleExerciseSubmit}
          onCancel={handleCloseExerciseModal}
        />
      </Modal>

      <Modal
        isOpen={isCategoryModalOpen}
        onClose={handleCloseCategoryModal}
        title={editingCategory ? 'Редактировать категорию' : 'Новая категория'}
      >
        <CategoryForm
          category={editingCategory}
          onSubmit={handleCategorySubmit}
          onCancel={handleCloseCategoryModal}
        />
      </Modal>
    </div>
  )
}
