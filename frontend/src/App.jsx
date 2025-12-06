import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import TaskPage from '../TaskPage.jsx';

import MatrixRain from './MatrixRain';

// App Component
function App() {
  const [showWelcome, setShowWelcome] = React.useState(true);
  const [theme, setTheme] = React.useState('light');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleEnter = () => {
    setShowWelcome(false);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Matrix Rain only in Dark Mode and NOT on Welcome Page */}
      {!showWelcome && theme === 'dark' && <MatrixRain />}



      <div className="relative z-10">
        {showWelcome ? (
          <WelcomePage onEnter={handleEnter} />
        ) : (
          <TaskPage theme={theme} toggleTheme={toggleTheme} />
        )}
      </div>
    </div>
  );
}

// Welcome Page Component
function WelcomePage({ onEnter }) {
  return (
    <div
      className="relative w-full min-h-screen bg-cover bg-center bg-no-repeat flex justify-center items-center text-center text-white"
      style={{
        backgroundImage: "url('./Background.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <div className="absolute inset-0 bg-black bg-opacity-50 z-10"></div>

      <div className="relative z-20 w-full max-w-3xl px-8 py-12 mx-auto bg-black/30 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl animate-fade-in">
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 text-shadow-lg text-white tracking-tight">
          Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Task Manager</span>
        </h1>
        <p className="text-xl md:text-2xl lg:text-3xl mb-10 text-shadow text-gray-200 font-light">
          Organize your tasks efficiently and boost your productivity
        </p>
        <button
          onClick={onEnter}
          className="group relative px-12 py-4 text-xl lg:text-2xl font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-full shadow-lg hover:shadow-blue-500/50 hover:scale-105 active:scale-95 transition-all duration-300 overflow-hidden"
        >
          <span className="relative z-10">Get Started</span>
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </button>
      </div>
    </div>
  );
}

export default App;

// Render the app
const container = document.getElementById('root');
const root = createRoot(container);
root.render(<App />);