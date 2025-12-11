import { useState, useMemo } from 'react'
import { useAppSelector } from '../store/hooks'
import { useNavigate } from 'react-router-dom'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart
} from 'recharts'
import '../styles/ios.css'
import './Dashboard.css'
import { Link } from 'react-router-dom'


function Dashboard() {
  const navigate = useNavigate()
  const { trainings } = useAppSelector((state) => state.trainings)
  const { exercises, categories } = useAppSelector((state) => state.exercises)
  
  const [period, setPeriod] = useState('month') // 'week', 'month', '3months', 'year'
  const [calendarDate, setCalendarDate] = useState(new Date()) // Текущий месяц календаря

  // Фильтрация тренировок по периоду
  const filteredTrainings = useMemo(() => {
    const now = new Date()
    let startDate = new Date()

    switch (period) {
      case 'week':
        startDate.setDate(now.getDate() - 7)
        break
      case 'month':
        startDate.setMonth(now.getMonth() - 1)
        break
      case '3months':
        startDate.setMonth(now.getMonth() - 3)
        break
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1)
        break
      default:
        startDate.setMonth(now.getMonth() - 1)
    }

    return trainings.filter(training => {
      if (!training.date) return false
      const trainingDate = new Date(training.date)
      return trainingDate >= startDate && trainingDate <= now
    })
  }, [trainings, period])

  // График посещений по дням
  const visitsData = useMemo(() => {
    const visitsMap = {}
    
    filteredTrainings.forEach(training => {
      if (!training.date) return
      const trainingDate = new Date(training.date)
      const dateKey = trainingDate.toISOString().split('T')[0] // YYYY-MM-DD для правильной сортировки
      const dateLabel = trainingDate.toLocaleDateString('ru-RU', { 
        day: 'numeric', 
        month: 'short' 
      })
      
      if (!visitsMap[dateKey]) {
        visitsMap[dateKey] = { dateKey, dateLabel, count: 0 }
      }
      visitsMap[dateKey].count += 1
    })

    return Object.values(visitsMap)
      .sort((a, b) => new Date(a.dateKey) - new Date(b.dateKey))
      .map(({ dateLabel, count }) => ({ date: dateLabel, count }))
  }, [filteredTrainings])

  // График упражнений по категориям
  const exercisesByCategory = useMemo(() => {
    const categoryMap = {}
    
    filteredTrainings.forEach(training => {
      if (!training.exercises) return
      
      training.exercises.forEach(trainingExercise => {
        const exercise = exercises.find(e => e.id === trainingExercise.exerciseId)
        if (!exercise) return
        
        const category = categories.find(c => c.id === exercise.categoryId)
        if (!category) return
        
        const categoryName = category.name
        if (!categoryMap[categoryName]) {
          categoryMap[categoryName] = {
            name: categoryName,
            count: 0,
            sets: 0,
            type: category.type
          }
        }
        
        categoryMap[categoryName].count += 1
        if (trainingExercise.sets) {
          categoryMap[categoryName].sets += trainingExercise.sets.length
        }
      })
    })

    return Object.values(categoryMap)
  }, [filteredTrainings, exercises, categories])

  // График калорий по дням
  const caloriesData = useMemo(() => {
    const caloriesMap = {}
    
    filteredTrainings.forEach(training => {
      if (!training.date || !training.exercises) return
      const trainingDate = new Date(training.date)
      const dateKey = trainingDate.toISOString().split('T')[0] // YYYY-MM-DD для правильной сортировки
      const dateLabel = trainingDate.toLocaleDateString('ru-RU', { 
        day: 'numeric', 
        month: 'short' 
      })
      
      let totalCalories = 0
      training.exercises.forEach(trainingExercise => {
        if (trainingExercise.sets) {
          trainingExercise.sets.forEach(set => {
            if (set.calories) {
              totalCalories += parseFloat(set.calories) || 0
            }
          })
        }
      })
      
      if (totalCalories > 0) {
        if (!caloriesMap[dateKey]) {
          caloriesMap[dateKey] = { dateKey, dateLabel, calories: 0 }
        }
        caloriesMap[dateKey].calories += totalCalories
      }
    })

    return Object.values(caloriesMap)
      .sort((a, b) => new Date(a.dateKey) - new Date(b.dateKey))
      .map(({ dateLabel, calories }) => ({ date: dateLabel, calories: Math.round(calories) }))
  }, [filteredTrainings])

  // Статистика по типам упражнений
  const exerciseTypeStats = useMemo(() => {
    const stats = { cardio: 0, strength: 0 }
    
    filteredTrainings.forEach(training => {
      if (!training.exercises) return
      
      training.exercises.forEach(trainingExercise => {
        const exercise = exercises.find(e => e.id === trainingExercise.exerciseId)
        if (!exercise) return
        
        const category = categories.find(c => c.id === exercise.categoryId)
        if (category) {
          stats[category.type] = (stats[category.type] || 0) + 1
        }
      })
    })

    return [
      { name: 'Кардио', value: stats.cardio, color: '#34C759' },
      { name: 'Силовые', value: stats.strength, color: '#007AFF' }
    ]
  }, [filteredTrainings, exercises, categories])

  // Детальные данные для кардио (расстояние, калории, длительность)
  const cardioDetailedData = useMemo(() => {
    const dataMap = {}
    
    filteredTrainings.forEach(training => {
      if (!training.date || !training.exercises) return
      const trainingDate = new Date(training.date)
      const dateKey = trainingDate.toISOString().split('T')[0] // YYYY-MM-DD для правильной сортировки
      const dateLabel = trainingDate.toLocaleDateString('ru-RU', { 
        day: 'numeric', 
        month: 'short' 
      })
      
      if (!dataMap[dateKey]) {
        dataMap[dateKey] = { dateKey, dateLabel, distance: 0, calories: 0, duration: 0 }
      }
      
      training.exercises.forEach(trainingExercise => {
        const exercise = exercises.find(e => e.id === trainingExercise.exerciseId)
        if (!exercise) return
        
        const category = categories.find(c => c.id === exercise.categoryId)
        if (!category || category.type !== 'cardio') return
        
        if (trainingExercise.sets) {
          trainingExercise.sets.forEach(set => {
            if (set.distance) {
              dataMap[dateKey].distance += parseFloat(set.distance) || 0
            }
            if (set.calories) {
              dataMap[dateKey].calories += parseFloat(set.calories) || 0
            }
            if (set.duration) {
              dataMap[dateKey].duration += parseFloat(set.duration) || 0
            }
          })
        }
      })
    })

    return Object.values(dataMap)
      .filter(d => d.distance > 0 || d.calories > 0 || d.duration > 0)
      .sort((a, b) => new Date(a.dateKey) - new Date(b.dateKey))
      .map(d => ({
        date: d.dateLabel,
        distance: Math.round(d.distance * 10) / 10,
        calories: Math.round(d.calories),
        duration: Math.round(d.duration)
      }))
  }, [filteredTrainings, exercises, categories])

  // Детальные данные для силовых (вес, повторения)
  const strengthDetailedData = useMemo(() => {
    const dataMap = {}
    
    filteredTrainings.forEach(training => {
      if (!training.date || !training.exercises) return
      const trainingDate = new Date(training.date)
      const dateKey = trainingDate.toISOString().split('T')[0] // YYYY-MM-DD для правильной сортировки
      const dateLabel = trainingDate.toLocaleDateString('ru-RU', { 
        day: 'numeric', 
        month: 'short' 
      })
      
      if (!dataMap[dateKey]) {
        dataMap[dateKey] = { dateKey, dateLabel, weight: 0, reps: 0, setsCount: 0 }
      }
      
      training.exercises.forEach(trainingExercise => {
        const exercise = exercises.find(e => e.id === trainingExercise.exerciseId)
        if (!exercise) return
        
        const category = categories.find(c => c.id === exercise.categoryId)
        if (!category || category.type !== 'strength') return
        
        if (trainingExercise.sets) {
          let totalWeight = 0
          let totalReps = 0
          
          trainingExercise.sets.forEach(set => {
            if (set.weight) {
              totalWeight += parseFloat(set.weight) || 0
            }
            if (set.reps) {
              totalReps += parseFloat(set.reps) || 0
            }
          })
          
          if (trainingExercise.sets.length > 0) {
            dataMap[dateKey].weight += totalWeight / trainingExercise.sets.length // Средний вес
            dataMap[dateKey].reps += totalReps / trainingExercise.sets.length // Средние повторения
            dataMap[dateKey].setsCount += trainingExercise.sets.length
          }
        }
      })
    })

    return Object.values(dataMap)
      .filter(d => d.weight > 0 || d.reps > 0)
      .sort((a, b) => new Date(a.dateKey) - new Date(b.dateKey))
      .map(d => ({
        date: d.dateLabel,
        weight: Math.round(d.weight * 10) / 10,
        reps: Math.round(d.reps)
      }))
  }, [filteredTrainings, exercises, categories])

  // Общая статистика
  const totalStats = useMemo(() => {
    let totalCalories = 0
    let totalSets = 0
    let totalExercises = 0

    filteredTrainings.forEach(training => {
      if (training.exercises) {
        training.exercises.forEach(trainingExercise => {
          totalExercises += 1
          if (trainingExercise.sets) {
            totalSets += trainingExercise.sets.length
            trainingExercise.sets.forEach(set => {
              if (set.calories) {
                totalCalories += parseFloat(set.calories) || 0
              }
            })
          }
        })
      }
    })

    return {
      trainings: filteredTrainings.length,
      exercises: totalExercises,
      sets: totalSets,
      calories: Math.round(totalCalories)
    }
  }, [filteredTrainings])

  // Функция для нормализации даты к формату YYYY-MM-DD (локальное время)
  const normalizeDate = (date) => {
    // Если дата уже в формате YYYY-MM-DD, возвращаем как есть
    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return date
    }
    
    // Иначе парсим как локальную дату
    const d = new Date(date)
    // Используем локальные методы для избежания проблем с часовыми поясами
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  // Получаем все даты с тренировками для календаря
  const trainingDates = useMemo(() => {
    const datesSet = new Set()
    trainings.forEach(training => {
      if (training.date) {
        const dateKey = normalizeDate(training.date)
        datesSet.add(dateKey)
      }
    })
    return datesSet
  }, [trainings])

  // Функция для нормализации даты из компонентов календаря (year, month, day)
  const normalizeCalendarDate = (day, month, year) => {
    const yearStr = String(year)
    const monthStr = String(month + 1).padStart(2, '0')
    const dayStr = String(day).padStart(2, '0')
    return `${yearStr}-${monthStr}-${dayStr}`
  }

  // Функции для работы с календарем
  const getCalendarDays = useMemo(() => {
    const year = calendarDate.getFullYear()
    const month = calendarDate.getMonth()
    
    // Первый день месяца
    const firstDay = new Date(year, month, 1)
    const firstDayOfWeek = firstDay.getDay() // 0 - воскресенье, 1 - понедельник...
    // В России неделя начинается с понедельника, поэтому корректируем
    const adjustedFirstDay = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1
    
    // Последний день месяца
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    
    // Дни предыдущего месяца
    const prevMonth = new Date(year, month, 0)
    const daysInPrevMonth = prevMonth.getDate()
    
    const days = []
    
    // Добавляем дни предыдущего месяца для заполнения первой недели
    for (let i = adjustedFirstDay - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i
      days.push({
        day,
        month: month - 1,
        year: month === 0 ? year - 1 : year,
        isCurrentMonth: false
      })
    }
    
    // Добавляем дни текущего месяца
    for (let day = 1; day <= daysInMonth; day++) {
      days.push({
        day,
        month,
        year,
        isCurrentMonth: true
      })
    }
    
    // Добавляем дни следующего месяца для заполнения последней недели
    const remainingDays = 42 - days.length // 6 недель * 7 дней
    for (let day = 1; day <= remainingDays; day++) {
      days.push({
        day,
        month: month + 1,
        year: month === 11 ? year + 1 : year,
        isCurrentMonth: false
      })
    }
    
    return days
  }, [calendarDate])

  const hasTrainingOnDate = (day, month, year) => {
    const dateKey = normalizeCalendarDate(day, month, year)
    return trainingDates.has(dateKey)
  }

  // Получить тренировку по дате (возвращает последнюю тренировку в этот день)
  const getTrainingByDate = (day, month, year) => {
    const dateKey = normalizeCalendarDate(day, month, year)
    
    // Находим все тренировки в этот день
    const trainingsOnDate = trainings.filter(training => {
      if (!training.date) return false
      const trainingDateKey = normalizeDate(training.date)
      return trainingDateKey === dateKey
    })
    
    if (trainingsOnDate.length === 0) return null
    
    // Возвращаем последнюю тренировку (самую свежую по времени создания или обновления)
    return trainingsOnDate.sort((a, b) => {
      const dateA = new Date(a.updatedAt || a.createdAt || a.date).getTime()
      const dateB = new Date(b.updatedAt || b.createdAt || b.date).getTime()
      return dateB - dateA
    })[0]
  }

  // Обработчик клика на день календаря
  const handleDayClick = (day, month, year) => {
    const training = getTrainingByDate(day, month, year)
    if (training) {
      navigate(`/training/${training.id}`)
    }
  }

  const goToPreviousMonth = () => {
    setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1))
  }

  const goToNextMonth = () => {
    setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1))
  }

  const goToToday = () => {
    setCalendarDate(new Date())
  }

  const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
  const monthNames = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ]

  return (
    <div className="dashboard">
      {/* Выбор периода */}
      <div className="dashboard-period-selector">
        <label className="ios-form-label">Период:</label>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="ios-form-select"
          style={{ marginBottom: '1.5rem' }}
        >
          <option value="week">Неделя</option>
          <option value="month">Месяц</option>
          <option value="3months">3 месяца</option>
          <option value="year">Год</option>
        </select>
      </div>

      {/* Календарь */}
      <div className="dashboard-chart-card">
        <h3 className="ios-title">Календарь тренировок</h3>
        <div className="dashboard-calendar">
          <div className="dashboard-calendar-header">
            <button 
              className="dashboard-calendar-nav-button" 
              onClick={goToPreviousMonth}
              aria-label="Предыдущий месяц"
            >
              ‹
            </button>
            <div className="dashboard-calendar-month-year">
              <span>{monthNames[calendarDate.getMonth()]} {calendarDate.getFullYear()}</span>
              <button 
                className="dashboard-calendar-today-button" 
                onClick={goToToday}
              >
                Сегодня
              </button>
            </div>
            <button 
              className="dashboard-calendar-nav-button" 
              onClick={goToNextMonth}
              aria-label="Следующий месяц"
            >
              ›
            </button>
          </div>
          <div className="dashboard-calendar-weekdays">
            {weekDays.map(day => (
              <div key={day} className="dashboard-calendar-weekday">{day}</div>
            ))}
          </div>
          <div className="dashboard-calendar-days">
            {getCalendarDays.map(({ day, month, year, isCurrentMonth }, index) => {
              const hasTraining = hasTrainingOnDate(day, month, year)
              const isToday = isCurrentMonth && 
                day === new Date().getDate() && 
                month === new Date().getMonth() && 
                year === new Date().getFullYear()
              
              return (
                <div
                  key={index}
                  className={`dashboard-calendar-day ${
                    !isCurrentMonth ? 'dashboard-calendar-day-other-month' : ''
                  } ${hasTraining ? 'dashboard-calendar-day-with-training' : ''} ${
                    isToday ? 'dashboard-calendar-day-today' : ''
                  }`}
                  onClick={() => {
                    if (hasTraining && isCurrentMonth) {
                      handleDayClick(day, month, year)
                    }
                  }}
                  style={hasTraining && isCurrentMonth ? { cursor: 'pointer' } : {}}
                >
                  {day}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Общая статистика */}
      <div className="dashboard-stats-grid">
        <Link to="/training-list" className="dashboard-stat-card">
          <div className="dashboard-stat-value">{totalStats.trainings}</div>
          <div className="dashboard-stat-label">Тренировок</div>
        </Link>
        <Link to="/exercises-list" className="dashboard-stat-card">
          <div className="dashboard-stat-value">{totalStats.exercises}</div>
          <div className="dashboard-stat-label">Упражнений</div>
        </Link>
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-value">{totalStats.sets}</div>
          <div className="dashboard-stat-label">Подходов</div>
        </div>
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-value">{totalStats.calories}</div>
          <div className="dashboard-stat-label">Ккал</div>
        </div>
      </div>

      {/* График посещений */}
      <div className="dashboard-chart-card">
        <h3 className="ios-title">Посещения тренировок</h3>
        {visitsData.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={visitsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E5EA" />
              <XAxis 
                dataKey="date" 
                stroke="#8E8E93"
                style={{ fontSize: 'var(--ios-font-size-small)' }}
              />
              <YAxis 
                stroke="#8E8E93"
                style={{ fontSize: 'var(--ios-font-size-small)' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#FFFFFF', 
                  border: '1px solid #E5E5EA',
                  borderRadius: '12px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke="#007AFF" 
                strokeWidth={2}
                dot={{ fill: '#007AFF', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="ios-empty-state">
            <p>Нет данных за выбранный период</p>
          </div>
        )}
      </div>

      {/* График упражнений по категориям */}
      <div className="dashboard-chart-card">
        <h3 className="ios-title">Упражнения по категориям</h3>
        {exercisesByCategory.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={exercisesByCategory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E5EA" />
              <XAxis 
                dataKey="name" 
                stroke="#8E8E93"
                style={{ fontSize: 'var(--ios-font-size-small)' }}
              />
              <YAxis 
                stroke="#8E8E93"
                style={{ fontSize: 'var(--ios-font-size-small)' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#FFFFFF', 
                  border: '1px solid #E5E5EA',
                  borderRadius: '12px'
                }}
              />
              <Legend />
              <Bar dataKey="count" fill="#007AFF" name="Количество упражнений" />
              <Bar dataKey="sets" fill="#34C759" name="Количество подходов" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="ios-empty-state">
            <p>Нет данных за выбранный период</p>
          </div>
        )}
      </div>

      {/* График калорий */}
      <div className="dashboard-chart-card">
        <h3 className="ios-title">Калории за период</h3>
        {caloriesData.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={caloriesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E5EA" />
              <XAxis 
                dataKey="date" 
                stroke="#8E8E93"
                style={{ fontSize: 'var(--ios-font-size-small)' }}
              />
              <YAxis 
                stroke="#8E8E93"
                style={{ fontSize: 'var(--ios-font-size-small)' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#FFFFFF', 
                  border: '1px solid #E5E5EA',
                  borderRadius: '12px'
                }}
                formatter={(value) => [`${value} ккал`, 'Калории']}
              />
              <Line 
                type="monotone" 
                dataKey="calories" 
                stroke="#FF9500" 
                strokeWidth={2}
                dot={{ fill: '#FF9500', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="ios-empty-state">
            <p>Нет данных о калориях за выбранный период</p>
          </div>
        )}
      </div>

      {/* Круговая диаграмма типов упражнений */}
      <div className="dashboard-chart-card">
        <h3 className="ios-title">Распределение по типам</h3>
        {exerciseTypeStats.some(s => s.value > 0) ? (
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={exerciseTypeStats}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {exerciseTypeStats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#FFFFFF', 
                  border: '1px solid #E5E5EA',
                  borderRadius: '12px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="ios-empty-state">
            <p>Нет данных за выбранный период</p>
          </div>
        )}
      </div>

      {/* Детальный график кардио */}
      <div className="dashboard-chart-card">
        <h3 className="ios-title">Кардио: Расстояние, Калории, Длительность</h3>
        {cardioDetailedData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={cardioDetailedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E5EA" />
              <XAxis 
                dataKey="date" 
                stroke="#8E8E93"
                style={{ fontSize: '0.75rem' }}
              />
              <YAxis 
                yAxisId="left"
                stroke="#8E8E93"
                style={{ fontSize: 'var(--ios-font-size-small)' }}
                label={{ value: 'Расстояние (км)', angle: -90, position: 'insideLeft' }}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                stroke="#8E8E93"
                style={{ fontSize: 'var(--ios-font-size-small)' }}
                label={{ value: 'Калории / Время', angle: 90, position: 'insideRight' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#FFFFFF', 
                  border: '1px solid #E5E5EA',
                  borderRadius: '12px'
                }}
                formatter={(value, name) => {
                  if (name === 'distance') return [`${value} км`, 'Расстояние']
                  if (name === 'calories') return [`${value} ккал`, 'Калории']
                  if (name === 'duration') return [`${value} мин`, 'Длительность']
                  return value
                }}
              />
              <Legend />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="distance" 
                stroke="#007AFF" 
                strokeWidth={2}
                dot={{ fill: '#007AFF', r: 4 }}
                name="Расстояние (км)"
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="calories" 
                stroke="#34C759" 
                strokeWidth={2}
                dot={{ fill: '#34C759', r: 4 }}
                name="Калории"
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="duration" 
                stroke="#FF9500" 
                strokeWidth={2}
                dot={{ fill: '#FF9500', r: 4 }}
                name="Длительность (мин)"
              />
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <div className="ios-empty-state">
            <p>Нет данных о кардио за выбранный период</p>
          </div>
        )}
      </div>

      {/* Детальный график силовых */}
      <div className="dashboard-chart-card">
        <h3 className="ios-title">Силовые: Вес, Повторения</h3>
        {strengthDetailedData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={strengthDetailedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E5EA" />
              <XAxis 
                dataKey="date" 
                stroke="#8E8E93"
                style={{ fontSize: '0.75rem' }}
              />
              <YAxis 
                yAxisId="left"
                stroke="#8E8E93"
                style={{ fontSize: 'var(--ios-font-size-small)' }}
                label={{ value: 'Вес (кг)', angle: -90, position: 'insideLeft' }}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                stroke="#8E8E93"
                style={{ fontSize: 'var(--ios-font-size-small)' }}
                label={{ value: 'Повторения', angle: 90, position: 'insideRight' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#FFFFFF', 
                  border: '1px solid #E5E5EA',
                  borderRadius: '12px'
                }}
                formatter={(value, name) => {
                  if (name === 'weight') return [`${value} кг`, 'Вес']
                  if (name === 'reps') return [`${value}`, 'Повторения']
                  return value
                }}
              />
              <Legend />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="weight" 
                stroke="#007AFF" 
                strokeWidth={2}
                dot={{ fill: '#007AFF', r: 4 }}
                name="Вес (кг)"
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="reps" 
                stroke="#FF3B30" 
                strokeWidth={2}
                dot={{ fill: '#FF3B30', r: 4 }}
                name="Повторения"
              />
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <div className="ios-empty-state">
            <p>Нет данных о силовых упражнениях за выбранный период</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard

