# 🌦️ Weather App

A simple Weather Application built using **Flask (Backend)** and **HTML, CSS, JavaScript (Frontend)** that fetches real-time weather data using an external Weather API.

## 🚀 Features

* Search weather by city name
* Real-time weather information
* Displays:

  * Temperature
  * Weather conditions
  * Humidity
  * Wind speed
* Responsive frontend UI
* Secure API key handling using `config.py`

---

## 🛠️ Tech Stack

### Frontend

* HTML
* CSS
* JavaScript

### Backend

* Flask (Python)

### API

* Weather API (configured in `config.py`)

---

## 📂 Project Structure

```bash
weather-app/
│
├── static/
│   ├── style.css
│   └── script.js
│
├── templates/
│   └── index.html
│
├── app.py
├── config.py
├── requirements.txt
├── .gitignore
└── README.md
```

---

## ⚙️ Setup Instructions0

### 1. Clone Repository

```bash
git clone https://github.com/arshadsaifii01/WeatherVista
cd weather-app
```

---

### 2. Create Virtual Environment

Windows:

```bash
python -m venv venv
venv\Scripts\activate
```

Mac/Linux:

```bash
python3 -m venv venv
source venv/bin/activate
```

---

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

---

### 4. Create `config.py`

Inside the project root folder, create:

```python
API_KEY = "YOUR_WEATHER_API_KEY"
```

Replace:

```text
YOUR_WEATHER_API_KEY
```

with your actual API key.

---

### 5. Run Flask Server

```bash
python app.py
```

Server will start on:

```text
http://127.0.0.1:5000/
```

Open it in your browser.

---

## 🔒 Security

To keep the API key secure:

Add `config.py` to `.gitignore`

```gitignore
config.py
```

Never upload API keys to GitHub.

---

## 📦 requirements.txt

Example:

```txt
Flask
requests
```

Install using:

```bash
pip install -r requirements.txt
```

---

## 📸 Demo

(Add screenshots here)

---

## 🤝 Contributing

Fork the repository and submit pull requests.

---

## 📄 License

This project is open-source and available under the MIT License.
