import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navigation from './components/Navigation'
import Home from './pages/Home'
import About from './pages/About'
import Contact from './pages/Contact'
import TrainingList from './pages/TrainingList'
import TrainingDetail from './pages/TrainingDetail'
import './App.css'
import ExercisesList from './pages/ExercisesList'

function App() {
  return (
    <Router>
      <div className="app">
        <Navigation />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/training-list" element={<TrainingList />} />
          <Route path="/training/:id" element={<TrainingDetail />} />
          <Route path="/exercises-list" element={<ExercisesList />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App

