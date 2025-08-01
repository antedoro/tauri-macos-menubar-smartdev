import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import mqtt from 'mqtt';
import './App.css';

function App() {
  const [temp, setTemp] = useState('--');
  const [hum, setHum] = useState('--');
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    invoke('init');

    const client = mqtt.connect('ws://localhost:9001');

    client.on('connect', () => {
      client.subscribe('esp32/dht22');
    });

    client.on('message', (_, message) => {
      try {
        const data = JSON.parse(message.toString());
        if (data.temp !== undefined) {
          setTemp(data.temp);
        }
        if (data.hum !== undefined) {
          setHum(data.hum);
        }
      } catch (e) {
        console.error('Errore parsing JSON:', e);
      }
    });

    return () => {
      client.end();
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    invoke('set_tray_title', { title: `${temp}°C - ${hum}%` });
  }, [temp, hum]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <div className="container">
      <div className="theme-switch">
        <label className="switch">
          <input
            type="checkbox"
            id="theme-toggle"
            checked={theme === 'dark'}
            onChange={toggleTheme}
          />
          <span className="slider"></span>
        </label>
      </div>

      <h1>ESP32 - DHT22</h1>

      <div className="card">
        <div className="value">{temp} °C</div>
        <div className="label">Temperatura</div>
      </div>

      <div className="card">
        <div className="value">{hum} %</div>
        <div className="label">Umidità</div>
      </div>
      <p style={{ textAlign: 'center', fontSize: '0.725rem' }}>by V.Antedoro</p>
    </div>
  );
}

export default App;
