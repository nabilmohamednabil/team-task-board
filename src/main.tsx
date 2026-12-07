import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { TaskStateProvider } from './state/TaskStateProvider';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
      <TaskStateProvider>
          <App />
      </TaskStateProvider>
  </React.StrictMode>,
);
