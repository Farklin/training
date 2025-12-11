import { useState } from 'react'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { addExercise, deleteExercise, updateExercise, addCategory, deleteCategory, updateCategory } from '../store/slices/exercisesSlice'
import Modal from '../components/Modal'
import ExerciseForm from '../components/ExerciseForm'
import CategoryForm from '../components/CategoryForm'
import { HiOutlinePencil, HiOutlineTrash, HiOutlineHeart, HiOutlineFire } from 'react-icons/hi'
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
          <h1 style={{ fontSize: '1rem' }}>Упражнения</h1>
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
        <div className="ios-card" style={{ padding: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h2 className="ios-title" style={{ fontSize: 'var(--ios-font-size-base)', fontWeight: 500, margin: 0 }}>Категории</h2>
            <button
              className="ios-button ios-button-secondary"
              onClick={handleOpenCategoryModal}
              style={{ padding: '0.3rem 0.5rem', fontSize: '0.7rem' }}
            >
              + Добавить
            </button>
          </div>

          {error && <div className="ios-button ios-button-danger" style={{ width: '100%', marginBottom: '1rem' }}>{error}</div>}

          {loading && <div className="ios-empty-state"><p>Загрузка...</p></div>}

          <div className="ios-list">
            {categories.map((category) => (
              <div key={category.id} className="ios-list-item" style={{ padding: '0.5rem' }}>
                <div className="ios-list-item-content" style={{ flex: 1 }}>
                  <h3 className="ios-title" style={{ fontSize: 'var(--ios-font-size-base)', fontWeight: 500, margin: 0 }}>{category.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.25rem' }}>
                    {category.type === 'cardio' ? (
                      <HiOutlineHeart size={12} color="#8e8e93" />
                    ) : (
                      <HiOutlineFire size={12} color="#8e8e93" />
                    )}
                    <span style={{ fontSize: 'var(--ios-font-size-xsmall)', color: '#8e8e93' }}>
                      {category.type === 'cardio' ? 'Кардио' : 'Силовые'}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.3rem' }}>
                  <button
                    className="ios-button ios-button-secondary"
                    style={{ padding: '0.3rem', minWidth: 'auto' }}
                    onClick={() => handleEditCategory(category)}
                    title="Редактировать"
                  >
                    <HiOutlinePencil size={14} />
                  </button>
                  <button
                    className="ios-button ios-button-danger"
                    style={{ padding: '0.3rem', minWidth: 'auto' }}
                    onClick={() => handleDeleteCategory(category.id)}
                    title="Удалить"
                  >
                    <HiOutlineTrash size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ios-card" style={{ padding: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h2 className="ios-title" style={{ fontSize: 'var(--ios-font-size-base)', fontWeight: 500, margin: 0 }}>Упражнения</h2>
            <button
              className="ios-button ios-button-secondary"
              onClick={handleOpenExerciseModal}
              style={{ padding: '0.3rem 0.5rem', fontSize: '0.7rem' }}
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
              <div key={category.id} style={{ marginBottom: '1rem' }}>
                <h3 className="ios-title" style={{ marginBottom: '0.5rem', fontSize: 'var(--ios-font-size-base)', color: 'var(--ios-gray)', fontWeight: 600 }}>
                  {category.name} ({categoryExercises.length})
                </h3>
                <div className="ios-list">
                  {categoryExercises.map((exercise) => (
                    <div key={exercise.id} className="ios-list-item" style={{ padding: '0.5rem' }}>
                      <div className="ios-list-item-content" style={{ flex: 1 }}>
                        <h4 className="ios-title" style={{ fontSize: 'var(--ios-font-size-base)', fontWeight: 500, margin: 0 }}>{exercise.name}</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.25rem' }}>
                          {getCategoryType(exercise.categoryId) === 'cardio' ? (
                            <HiOutlineHeart size={12} color="#8e8e93" />
                          ) : (
                            <HiOutlineFire size={12} color="#8e8e93" />
                          )}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.3rem' }}>
                        <button
                          className="ios-button ios-button-secondary"
                          style={{ padding: '0.3rem', minWidth: 'auto' }}
                          onClick={() => handleEditExercise(exercise)}
                          title="Редактировать"
                        >
                          <HiOutlinePencil size={14} />
                        </button>
                        <button
                          className="ios-button ios-button-danger"
                          style={{ padding: '0.3rem', minWidth: 'auto' }}
                          onClick={() => handleDeleteExercise(exercise.id)}
                          title="Удалить"
                        >
                          <HiOutlineTrash size={14} />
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
