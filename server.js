document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');
    const cityName = document.querySelector('.city-name');
    const citySubtitle = document.querySelector('.city-subtitle');
    const prefixes = ['day-before-yesterday', 'yesterday', 'today', 'tomorrow', 'day-after-tomorrow'];
    const cards = prefixes.map(prefix => ({
        root: document.querySelector(`.${prefix}`),
        ...Object.fromEntries(['label', 'date', 'icon', 'temp-main', 'temp-low', 'temp-high', 'humidity', 'wind']
            .map(field => [field, document.querySelector(`.${prefix}-${field}`)])),
    }));
    let searchController;

    async function getJson(url, params, signal) {
        const endpoint = new URL(url);
        endpoint.search = new URLSearchParams(params);
        const response = await fetch(endpoint, { signal });
        if (!response.ok) throw new Error('Weather provider is unavailable');
        return response.json();
    }

    function weather(code, night = false) {
        const icon = (condition, nightIcon = condition) => `./assets/${night ? nightIcon : condition}.svg`;
        if (code === 0 || code === 1) return ['Clear', icon('01d', '01n')];
        if (code === 2) return ['Partly cloudy', icon('02d', '02n')];
        if (code === 3) return ['Overcast', icon('04d', '04n')];
        if ([45, 48].includes(code)) return ['Fog', './assets/fog.svg'];
        if ([51, 53, 55, 56, 57].includes(code)) return ['Drizzle', icon('09d', '09n')];
        if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return ['Rain', icon('10d', '10n')];
        if ([71, 73, 75, 77, 85, 86].includes(code)) return ['Snow', icon('13d', '13n')];
        if ([95, 96, 99].includes(code)) return ['Thunderstorms', icon('11d', '11n')];
        return ['Conditions unavailable', icon('03d', '03n')];
    }

    function measure(value, units) {
        return Number.isFinite(value) ? `${Math.round(value)}${units}` : '—';
    }

    async function search() {
        const city = searchInput.value.trim();
        if (!city) return;
        searchController?.abort();
        const controller = new AbortController();
        searchController = controller;
        const { signal } = controller;
        cityName.textContent = 'Loading weather…';
        citySubtitle.textContent = '';
        cards.forEach(card => { card.root.style.display = 'none'; });

        try {
            const locations = await getJson('https://geocoding-api.open-meteo.com/v1/search', {
                name: city, count: 1, language: 'en',
            }, signal);
            const location = locations.results?.[0];
            if (signal.aborted) return;
            if (!location) {
                cityName.textContent = 'City not found';
                citySubtitle.textContent = 'Try a different city name.';
                return;
            }
            const data = await getJson('https://api.open-meteo.com/v1/forecast', {
                latitude: location.latitude, longitude: location.longitude, forecast_days: 3, past_days: 2,
                current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,is_day,weather_code',
                daily: 'weather_code,relative_humidity_2m_mean,temperature_2m_max,temperature_2m_min,wind_speed_10m_max',
                timezone: 'auto',
            }, signal);
            if (signal.aborted) return;
            const { current, daily } = data;
            if (!current || daily?.time?.length !== cards.length) throw new Error('Unexpected weather response');
            const [condition] = weather(current.weather_code, current.is_day === 0);
            cityName.textContent = location.name;
            citySubtitle.textContent = [location.country, condition].filter(Boolean).join(' — ');
            cards.forEach((card, i) => {
                const isToday = i === 2;
                const date = new Date(`${daily.time[i]}T00:00:00Z`);
                const [, icon] = isToday ? weather(current.weather_code, current.is_day === 0) : weather(daily.weather_code[i]);
                card.label.textContent = date.toLocaleDateString(undefined, { weekday: 'long', timeZone: 'UTC' });
                card.date.textContent = date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
                card.icon.src = icon;
                card.icon.style.display = 'block';
                card['temp-main'].textContent = measure(isToday ? current.temperature_2m : daily.temperature_2m_max[i], '°C');
                card['temp-low'].textContent = `Low: ${measure(daily.temperature_2m_min[i], '°C')}`;
                card['temp-high'].textContent = `High: ${measure(daily.temperature_2m_max[i], '°C')}`;
                card.humidity.textContent = `Humidity: ${measure(isToday ? current.relative_humidity_2m : daily.relative_humidity_2m_mean[i], '%')}`;
                card.wind.textContent = `Wind: ${measure(isToday ? current.wind_speed_10m : daily.wind_speed_10m_max[i], ' km/h')}`;
                card.root.style.display = 'block';
            });
        } catch {
            if (signal.aborted) return;
            cards.forEach(card => { card.root.style.display = 'none'; });
            cityName.textContent = 'Weather unavailable';
            citySubtitle.textContent = 'Check your connection and try again.';
        }
    }

    searchBtn.addEventListener('click', search);
    searchInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
            e.preventDefault();
            search();
        }
    });
});
