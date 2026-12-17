import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './ThemeContext';
import './i18n/i18n';
import './styles.css';
import './header-controls.css';

class AppErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('Kerala Health failed to render:', error);
  }

  render() {
    if (this.state.failed) {
      return <main role="alert" style={{ maxWidth: '42rem', margin: '12vh auto', padding: '2rem', font: '16px/1.5 system-ui, sans-serif', color: '#16382b' }}>
        <h1 style={{ fontSize: '1.5rem' }}>Kerala Health could not start</h1>
        <p>Reload the app. If this continues, clear this site’s cached data or open it in a private window.</p>
        <button type="button" onClick={() => window.location.reload()}>Reload app</button>
      </main>;
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(<React.StrictMode><AppErrorBoundary><ThemeProvider><App /></ThemeProvider></AppErrorBoundary></React.StrictMode>);
