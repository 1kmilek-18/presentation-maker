import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { MainWork } from './pages/MainWork';
import { ProjectList } from './pages/ProjectList';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<ProjectList />} />
        <Route path="/project/:projectId" element={<MainWork />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
