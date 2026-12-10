import { useState } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { toast } from 'sonner';
import { api, getApiErrorMessage } from './lib/api';

interface HealthResponse {
  status: string;
  database: string;
}

function HomePage() {
  const [isTestingApi, setIsTestingApi] = useState(false);

  async function handleTestApi() {
    setIsTestingApi(true);
    try {
      const response = await api.get<HealthResponse>('/health');
      toast.success(`API: ${response.data.status} | Banco: ${response.data.database}`);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsTestingApi(false);
    }
  }

  return (
    <main style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Agendamento Esportivo</h1>
      <p>Ambiente base do frontend configurado.</p>

      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
        <button type="button" onClick={() => toast.success('Toast funcionando!')}>
          Testar Toast
        </button>

        <button type="button" onClick={handleTestApi} disabled={isTestingApi}>
          {isTestingApi ? 'Testando...' : 'Testar API (/health)'}
        </button>
      </div>
    </main>
  );
}

function CourtsPlaceholderPage() {
  return (
    <main style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Quadras</h1>
      <p>Página de listagem de quadras será implementada na Sprint 1 (Task 1.3).</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <nav
        style={{
          display: 'flex',
          gap: '1rem',
          padding: '1rem 2rem',
          borderBottom: '1px solid #ddd',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <Link to="/">Início</Link>
        <Link to="/courts">Quadras</Link>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/courts" element={<CourtsPlaceholderPage />} />
      </Routes>
    </BrowserRouter>
  );
}
