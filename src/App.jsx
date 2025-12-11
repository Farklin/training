import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navigation from './components/Navigation'
import Home from './pages/Home'
import TrainingList from './pages/TrainingList'
import TrainingDetail from './pages/TrainingDetail'
import './App.css'
import ExercisesList from './pages/ExercisesList'
import ImportExport from './pages/ImportExport'

function App() {
  return (
    <Router>
      <div className="app">
        <Navigation />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/training-list" element={<TrainingList />} />
          <Route path="/training/:id" element={<TrainingDetail />} />
          <Route path="/exercises-list" element={<ExercisesList />} />
          <Route path="/import-export" element={<ImportExport />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App

