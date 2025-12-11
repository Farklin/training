import { useState, useEffect } from 'react'
import { useAppSelector, useAppDispatch } from '../store/hooks'
import { setTrainings } from '../store/slices/trainingsSlice'
import { setExercises, setCategories } from '../store/slices/exercisesSlice'
import '../styles/ios.css'
import './Page.css'

export default function ImportExport() {
  const dispatch = useAppDispatch()
  const { trainings } = useAppSelector((state) => state.trainings)
  const { exercises, categories } = useAppSelector((state) => state.exercises)
  
  const [backupStatus, setBackupStatus] = useState('')
  const [importStatus, setImportStatus] = useState('')
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(false)

  // Загрузка состояния автобэкапа при монтировании
  useEffect(() => {
    const savedAutoBackup = localStorage.getItem('trening-auto-backup')
    setAutoBackupEnabled(savedAutoBackup === 'true')
    
    // Проверяем последний бэкап и делаем автоматический бэкап если нужно
    if (savedAutoBackup === 'true') {
      const lastBackup = localStorage.getItem('trening-last-backup-date')
      const today = new Date().toDateString()
      
      if (lastBackup !== today) {
        performAutoBackup()
      }
    }
  }, [])

  // Экспорт всех данных в JSON
  const exportData = () => {
    try {
      const exportData = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        data: {
          trainings,
          exercises,
          categories
        }
      }

      const dataStr = JSON.stringify(exportData, null, 2)
      const dataBlob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `trening-backup-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      setBackupStatus('Данные успешно экспортированы!')
      setTimeout(() => setBackupStatus(''), 3000)

      // Сохраняем дату последнего бэкапа
      localStorage.setItem('trening-last-backup-date', new Date().toDateString())
    } catch (error) {
      console.error('Ошибка экспорта:', error)
      setBackupStatus('Ошибка при экспорте данных')
      setTimeout(() => setBackupStatus(''), 5000)
    }
  }

  // Автоматический бэкап в localStorage
  const performAutoBackup = () => {
    try {
      const backupData = {
        version: '1.0',
        backupDate: new Date().toISOString(),
        data: {
          trainings,
          exercises,
          categories
        }
      }
      localStorage.setItem('trening-auto-backup-data', JSON.stringify(backupData))
      localStorage.setItem('trening-last-backup-date', new Date().toDateString())
    } catch (error) {
      console.error('Ошибка автобэкапа:', error)
    }
  }

  // Восстановление из автоматического бэкапа
  const restoreFromAutoBackup = () => {
    try {
      const backupDataStr = localStorage.getItem('trening-auto-backup-data')
      if (!backupDataStr) {
        setImportStatus('Автоматический бэкап не найден')
        setTimeout(() => setImportStatus(''), 3000)
        return
      }

      const backupData = JSON.parse(backupDataStr)
      
      if (confirm(`Восстановить данные из бэкапа от ${new Date(backupData.backupDate).toLocaleString('ru-RU')}? Все текущие данные будут заменены.`)) {
        dispatch(setTrainings(backupData.data.trainings || []))
        dispatch(setExercises(backupData.data.exercises || []))
        dispatch(setCategories(backupData.data.categories || []))
        
        setImportStatus('Данные успешно восстановлены из автоматического бэкапа!')
        setTimeout(() => setImportStatus(''), 3000)
      }
    } catch (error) {
      console.error('Ошибка восстановления:', error)
      setImportStatus('Ошибка при восстановлении данных')
      setTimeout(() => setImportStatus(''), 5000)
    }
  }

  // Импорт данных из файла
  const importData = (event) => {
    const file = event.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const importData = JSON.parse(e.target.result)
        
        // Проверяем структуру данных
        if (!importData.data) {
          throw new Error('Неверный формат файла')
        }

        if (confirm(`Импортировать данные? Все текущие данные будут заменены. Дата экспорта: ${importData.exportDate ? new Date(importData.exportDate).toLocaleString('ru-RU') : 'не указана'}`)) {
          dispatch(setTrainings(importData.data.trainings || []))
          dispatch(setExercises(importData.data.exercises || []))
          dispatch(setCategories(importData.data.categories || []))
          
          setImportStatus('Данные успешно импортированы!')
          setTimeout(() => setImportStatus(''), 3000)

          // Если включен автобэкап, обновляем его
          if (autoBackupEnabled) {
            performAutoBackup()
          }
        }
      } catch (error) {
        console.error('Ошибка импорта:', error)
        setImportStatus('Ошибка при импорте данных. Проверьте формат файла.')
        setTimeout(() => setImportStatus(''), 5000)
      }
    }
    reader.readAsText(file)
    
    // Сбрасываем input для возможности повторного выбора того же файла
    event.target.value = ''
  }

  // Переключение автобэкапа
  const toggleAutoBackup = () => {
    const newValue = !autoBackupEnabled
    setAutoBackupEnabled(newValue)
    localStorage.setItem('trening-auto-backup', newValue.toString())
    
    if (newValue) {
      performAutoBackup()
      setBackupStatus('Автобэкап включен и выполнен!')
      setTimeout(() => setBackupStatus(''), 3000)
    } else {
      setBackupStatus('Автобэкап отключен')
      setTimeout(() => setBackupStatus(''), 3000)
    }
  }

  // Получение информации о последнем бэкапе
  const getLastBackupInfo = () => {
    const lastBackupDate = localStorage.getItem('trening-last-backup-date')
    const backupDataStr = localStorage.getItem('trening-auto-backup-data')
    
    if (!lastBackupDate || !backupDataStr) {
      return null
    }

    try {
      const backupData = JSON.parse(backupDataStr)
      return {
        date: new Date(backupData.backupDate),
        trainingsCount: backupData.data.trainings?.length || 0,
        exercisesCount: backupData.data.exercises?.length || 0,
        categoriesCount: backupData.data.categories?.length || 0
      }
    } catch {
      return null
    }
  }

  const lastBackupInfo = getLastBackupInfo()

  return (
    <div className="ios-page">
      <div className="ios-header">
        <div className="ios-header-content">
          <h1>Импорт / Экспорт</h1>
        </div>
      </div>

      <div className="ios-content">
        {/* Статистика текущих данных */}
        <div className="import-export-stats">
          <h2 className="ios-title">Текущие данные</h2>
          <div className="import-export-stat-item">
            <span className="import-export-stat-label">Тренировок:</span>
            <span className="import-export-stat-value">{trainings.length}</span>
          </div>
          <div className="import-export-stat-item">
            <span className="import-export-stat-label">Упражнений:</span>
            <span className="import-export-stat-value">{exercises.length}</span>
          </div>
          <div className="import-export-stat-item">
            <span className="import-export-stat-label">Категорий:</span>
            <span className="import-export-stat-value">{categories.length}</span>
          </div>
        </div>

        {/* Статус сообщения */}
        {backupStatus && (
          <div className={`ios-button ${backupStatus.includes('Ошибка') ? 'ios-button-danger' : 'ios-button-success'}`} style={{ width: '100%', marginBottom: '1rem' }}>
            {backupStatus}
          </div>
        )}
        {importStatus && (
          <div className={`ios-button ${importStatus.includes('Ошибка') ? 'ios-button-danger' : 'ios-button-success'}`} style={{ width: '100%', marginBottom: '1rem' }}>
            {importStatus}
          </div>
        )}

        {/* Экспорт */}
        <div className="ios-card" style={{ marginBottom: '1.5rem' }}>
          <h3 className="ios-title">Экспорт данных</h3>
          <p className="ios-subtitle" style={{ marginBottom: '1rem' }}>
            Скачайте все ваши данные в JSON файл для резервного копирования
          </p>
          <button 
            className="ios-button ios-button-primary" 
            onClick={exportData}
            style={{ width: '100%' }}
          >
            Экспортировать данные
          </button>
        </div>

        {/* Импорт */}
        <div className="ios-card" style={{ marginBottom: '1.5rem' }}>
          <h3 className="ios-title">Импорт данных</h3>
          <p className="ios-subtitle" style={{ marginBottom: '1rem' }}>
            Восстановите данные из ранее экспортированного файла. Внимание: это заменит все текущие данные!
          </p>
          <label className="ios-button ios-button-secondary" style={{ width: '100%', display: 'block', textAlign: 'center', cursor: 'pointer' }}>
            Выбрать файл для импорта
            <input
              type="file"
              accept=".json"
              onChange={importData}
              style={{ display: 'none' }}
            />
          </label>
        </div>

        {/* Автоматический бэкап */}
        <div className="ios-card" style={{ marginBottom: '1.5rem' }}>
          <h3 className="ios-title">Автоматический бэкап</h3>
          <p className="ios-subtitle" style={{ marginBottom: '1rem' }}>
            Автоматически сохранять копию данных каждый день в браузере
          </p>
          <div className="import-export-toggle">
            <span className="import-export-toggle-label">
              Автобэкап {autoBackupEnabled ? 'включен' : 'выключен'}
            </span>
            <button
              className={`ios-button ${autoBackupEnabled ? 'ios-button-success' : 'ios-button-secondary'}`}
              onClick={toggleAutoBackup}
              style={{ minWidth: '100px' }}
            >
              {autoBackupEnabled ? 'Включен' : 'Выключен'}
            </button>
          </div>
          {autoBackupEnabled && lastBackupInfo && (
            <div className="import-export-backup-info">
              <p className="ios-subtitle" style={{ marginTop: '1rem', fontSize: 'var(--ios-font-size-medium)' }}>
                Последний бэкап: {lastBackupInfo.date.toLocaleString('ru-RU')}
              </p>
              <p className="ios-subtitle" style={{ fontSize: 'var(--ios-font-size-medium)' }}>
                Содержит: {lastBackupInfo.trainingsCount} тренировок, {lastBackupInfo.exercisesCount} упражнений, {lastBackupInfo.categoriesCount} категорий
              </p>
              <button
                className="ios-button ios-button-secondary"
                onClick={restoreFromAutoBackup}
                style={{ width: '100%', marginTop: '1rem' }}
              >
                Восстановить из автобэкапа
              </button>
            </div>
          )}
        </div>

        {/* Предупреждение */}
        <div className="ios-card" style={{ background: '#FFF3CD', border: '1px solid #FFC107' }}>
          <p className="ios-subtitle" style={{ color: '#856404', fontSize: 'var(--ios-font-size-medium)', margin: 0 }}>
            ⚠️ Рекомендуется регулярно экспортировать данные для надежного хранения. 
            Автобэкап хранится только в браузере и может быть удален при очистке данных браузера.
          </p>
        </div>
      </div>
    </div>
  )
}

