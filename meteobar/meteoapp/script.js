let chart, dataLog = [];
let chartData = {
  labels: [],
  datasets: [
    {
      label: 'Temperatura (°C)',
      data: [],
      borderColor: '#f44336',
      fill: false,
      tension: 0.2
    },
    {
      label: 'Umidità (%)',
      data: [],
      borderColor: '#2196f3',
      fill: false,
      tension: 0.2
    }
  ]
};

// Settings con fallback
let settings = {
  topic: localStorage.getItem('mqtt_topic') || 'esp32/dht22',
  tempAlert: parseFloat(localStorage.getItem('temp_alert')) || 30
};

// Tema (dark/light)
const toggle = document.getElementById('theme-toggle');
const root = document.documentElement;
const savedTheme = localStorage.getItem('theme') || 'light';
root.setAttribute('data-theme', savedTheme);
toggle.checked = savedTheme === 'dark';
toggle.addEventListener('change', () => {
  const newTheme = toggle.checked ? 'dark' : 'light';
  root.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
});

// Apri pagina impostazioni
function openSettings() {
  window.location.href = 'settings.html';
}

// Grafico Chart.js
function setupChart() {
  const ctx = document.getElementById('chart').getContext('2d');
  chart = new Chart(ctx, {
    type: 'line',
    data: chartData,
    options: {
      responsive: true,
      scales: {
        x: { display: false },
        y: { beginAtZero: true }
      },
      plugins: { legend: { display: false } }
    }
  });
}

setupChart();

// MQTT WebSocket
const client = mqtt.connect('ws://localhost:9001');
client.on('connect', () => {
  client.subscribe(settings.topic);
});

client.on('message', (topic, message) => {
  try {
    const payload = JSON.parse(message.toString());
    const temp = payload.temp;
    const hum = payload.hum;
    const now = new Date().toLocaleTimeString();

    // Log
    const entry = { time: now, temp, hum };
    dataLog.unshift(entry);
    if (dataLog.length > 10) dataLog.pop();
    updateLog();

    // UI
    document.getElementById('temp').innerText = `${temp} °C`;
    document.getElementById('hum').innerText = `${hum} %`;

    // Colore dinamico
    const tempCard = document.getElementById('temp-card');
    if (temp >= settings.tempAlert) {
      tempCard.classList.add('danger');
    } else {
      tempCard.classList.remove('danger');
    }

    // Aggiorna grafico
    chart.data.labels.unshift(now);
    chart.data.datasets[0].data.unshift(temp);
    chart.data.datasets[1].data.unshift(hum);

    if (chart.data.labels.length > 20) {
      chart.data.labels.pop();
      chart.data.datasets[0].data.pop();
      chart.data.datasets[1].data.pop();
    }

    chart.update();

  } catch (e) {
    console.error('Errore parsing JSON:', e);
  }
});

// Log visivo
function updateLog() {
  const logDiv = document.getElementById('log');
  logDiv.innerHTML = dataLog.map(e =>
    `${e.time}: 🌡 ${e.temp}°C - 💧 ${e.hum}%`
  ).join('<br>');
}

// Download CSV
function downloadCSV() {
  const header = 'Timestamp,Temperatura (°C),Umidità (%)\n';
  const rows = dataLog.map(e => `${e.time},${e.temp},${e.hum}`).join('\n');
  const csvContent = header + rows;
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'dati_dht22.csv';
  link.click();
}
