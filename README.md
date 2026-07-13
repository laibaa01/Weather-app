# 🌤 Skye — Weather App

A professional weather app with glassmorphism UI, dynamic color theming, and real-time OpenWeatherMap data.


### 3. Open the App
Just open `index.html` in any modern browser — no build tools needed.

---

## 🗂 File Structure

```
weather-app/
├── index.html   — Markup & layout
├── style.css    — All styles, animations, glassmorphism
├── app.js       — API logic, theming, unit conversion
└── README.md    — This file
```

---

## ✨ Features

| Feature | Detail |
|---|---|
| City search | Type any city + press Enter or click → |
| °C / °F toggle | Converts temperature & wind speed live |
| Dynamic backgrounds | Colors shift based on weather condition |
| Weather icon | Official OpenWeatherMap icons with glow effect |
| Humidity, Wind, Visibility | Live stats in a clean card layout |
| Pressure, Sunrise, Sunset | Extra context pills at the bottom |
| Error handling | Clear messages for invalid cities or network issues |
| Session memory | Remembers your last city on refresh |
| Responsive | Works on mobile, tablet, and desktop |

---

## 🎨 Condition Themes

The background orbs and accent color automatically shift based on weather:

| Condition | Accent Color |
|---|---|
| Clear / Sunny | Warm amber `#ffb347` |
| Cloudy | Steel blue `#90b4d6` |
| Rain / Drizzle | Sky blue `#4fc3f7` |
| Thunderstorm | Soft purple `#b39ddb` |
| Snow | Ice white `#e0f7fa` |
| Mist / Haze | Warm grey / amber |
| Default | Cyan `#00d4ff` |

---

## 🔧 API Reference

- **Endpoint:** `https://api.openweathermap.org/data/2.5/weather`
- **Free tier limit:** 1,000 calls/day, 60 calls/min
- **Documentation:** [openweathermap.org/current](https://openweathermap.org/current)
