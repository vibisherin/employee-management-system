
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import MainLayout from './layouts/MainLayout';

import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Projects from './pages/Projects';
import Tasks from './pages/Tasks';
import Reports from './pages/Reports';

function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route path="/" element={<MainLayout />}>

          <Route index element={<Navigate to="/dashboard" replace />} />

          <Route path="dashboard" element={<Dashboard />} />

          <Route path="employees" element={<Employees />} />

          <Route path="projects" element={<Projects />} />

          <Route path="tasks" element={<Tasks />} />

          <Route path="reports" element={<Reports />} />

        </Route>

      </Routes>

    </BrowserRouter>
  );
}

export default App;
