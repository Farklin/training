import { useState } from 'react'
import '../styles/ios.css'

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    alert(`Спасибо, ${formData.name}! Ваше сообщение отправлено.`)
    setFormData({ name: '', email: '', message: '' })
  }

  return (
    <div className="ios-page">
      <div className="ios-header">
        <h1>Контакты</h1>
      </div>
      <div className="ios-content">
        <div className="ios-card">
          <h2 className="ios-title">Форма обратной связи</h2>
          <form onSubmit={handleSubmit}>
            <div className="ios-form-group">
              <label htmlFor="name" className="ios-form-label">Имя</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Введите ваше имя"
                className="ios-form-input"
              />
            </div>
            <div className="ios-form-group">
              <label htmlFor="email" className="ios-form-label">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="your@email.com"
                className="ios-form-input"
              />
            </div>
            <div className="ios-form-group">
              <label htmlFor="message" className="ios-form-label">Сообщение</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows="5"
                placeholder="Введите ваше сообщение"
                className="ios-form-textarea"
              />
            </div>
            <button type="submit" className="ios-button ios-button-primary" style={{ width: '100%' }}>
              Отправить
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Contact

