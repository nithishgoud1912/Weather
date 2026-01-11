document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');

    const cityName = document.querySelector('.city-name');
    const citySubtitle = document.querySelector('.city-subtitle');
    const weatherIcon = document.querySelector('.weather-icon');



    const dby = document.querySelector('.day-before-yesterday');
    const dbyLabel = document.querySelector('.day-before-yesterday-label');
    const dbyDate = document.querySelector('.day-before-yesterday-date');
    const dbyIcon = document.querySelector('.day-before-yesterday-icon');
    const dbyTempMain = document.querySelector('.day-before-yesterday-temp-main');
    const dbyTempLow = document.querySelector('.day-before-yesterday-temp-low');
    const dbyTempHigh = document.querySelector('.day-before-yesterday-temp-high');
    const dbyHumidity = document.querySelector('.day-before-yesterday-humidity');
    const dbyWind = document.querySelector('.day-before-yesterday-wind');



    const yesterday = document.querySelector('.yesterday');
    const yesterdayLabel = document.querySelector('.yesterday-label');
    const yesterdayDate = document.querySelector('.yesterday-date');
    const yesterdayIcon = document.querySelector('.yesterday-icon');
    const yesterdayTempMain = document.querySelector('.yesterday-temp-main');
    const yesterdayTempLow = document.querySelector('.yesterday-temp-low');
    const yesterdayTempHigh = document.querySelector('.yesterday-temp-high');
    const yesterdayHumidity = document.querySelector('.yesterday-humidity');
    const yesterdayWind = document.querySelector('.yesterday-wind');


    const today = document.querySelector('.today');
    const todayLabel = document.querySelector('.today-label');
    const todayDate = document.querySelector('.today-date');
    const todayIcon = document.querySelector('.today-icon');
    const todayTempMain = document.querySelector('.today-temp-main');
    const todayTempLow = document.querySelector('.today-temp-low');
    const todayTempHigh = document.querySelector('.today-temp-high');
    const todayHumidity = document.querySelector('.today-humidity');
    const todayWind = document.querySelector('.today-wind');



    const tomorrow = document.querySelector('.tomorrow');
    const tomorrowLabel = document.querySelector('.tomorrow-label');
    const tomorrowDate = document.querySelector('.tomorrow-date');
    const tomorrowIcon = document.querySelector('.tomorrow-icon');
    const tomorrowTempMain = document.querySelector('.tomorrow-temp-main');
    const tomorrowTempLow = document.querySelector('.tomorrow-temp-low');
    const tomorrowTempHigh = document.querySelector('.tomorrow-temp-high');
    const tomorrowHumidity = document.querySelector('.tomorrow-humidity');
    const tomorrowWind = document.querySelector('.tomorrow-wind');


    const dat = document.querySelector('.day-after-tomorrow');
    const datLabel = document.querySelector('.day-after-tomorrow-label');
    const datDate = document.querySelector('.day-after-tomorrow-date');
    const datIcon = document.querySelector('.day-after-tomorrow-icon');
    const datTempMain = document.querySelector('.day-after-tomorrow-temp-main');
    const datTempLow = document.querySelector('.day-after-tomorrow-temp-low');
    const datTempHigh = document.querySelector('.day-after-tomorrow-temp-high');
    const datHumidity = document.querySelector('.day-after-tomorrow-humidity');
    const datWind = document.querySelector('.day-after-tomorrow-wind');


    searchBtn.addEventListener('click', () => {
        const city = searchInput.value;
        const API_KEY = "fefdef4d8cb16386dd19161f1b830427";

        const URL1 = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;

        fetch(URL1)
            .then(res => res.json())
            .then(data1 => {
                if (data1.cod !== 200) {
                    cityName.innerHTML = "City Not Found";
                    citySubtitle.innerHTML = "Please try again";
                    searchInput.value = "";
                    cityName.style.fontSize = "2rem";
                    cityName.style.color = "red";
                    dby.style.display = 'none';
                    yesterday.style.display = 'none';
                    today.style.display = 'none';
                    tomorrow.style.display = 'none';
                    dat.style.display = 'none';
                    console.log(`Error: ${data1.message}`);
                    return;
                }

                const lon = data1.coord.lon;
                const lat = data1.coord.lat;

                const URL2 = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&forecast_days=3&past_days=2&daily=weather_code,relative_humidity_2m_mean,temperature_2m_max,temperature_2m_min,sunrise,sunset,daylight_duration,wind_speed_10m_max&timezone=auto`;

                fetch(URL2)
                    .then(res => res.json())
                    .then(data2 => {
                        console.log(data1);
                        console.log(data2);
                        // display block
                        dby.style.display = 'block';
                        yesterday.style.display = 'block';
                        today.style.display = 'block';
                        tomorrow.style.display = 'block';
                        dat.style.display = 'block';
                        // Update CITY HEADER
                        cityName.innerHTML = data1.name;
                        cityName.style.color = "black";
                        citySubtitle.innerHTML = `${data1.sys.country} - ${data1.weather[0].description}`;
                        todayIcon.style.display = 'block';
                        yesterdayIcon.style.display = 'block';
                        dbyIcon.style.display = 'block';
                        tomorrowIcon.style.display = 'block';
                        datIcon.style.display = 'block';
                        // Update TODAY
                        todayLabel.innerHTML = formatWeatherDay(Math.floor(Date.now() / 1000));
                        todayDate.innerHTML = formatDate(Date.now());
                        todayIcon.src = `${getWeatherIcontoday(data1.weather[0].icon)}`;
                        todayTempMain.innerHTML = `${Math.round(data1.main.temp)}°C`;
                        todayTempLow.innerHTML = `Low: ${Math.round(data2.daily.temperature_2m_min[2])}°C`;
                        todayTempHigh.innerHTML = `High: ${Math.round(data2.daily.temperature_2m_max[2])}°C`;
                        todayHumidity.innerHTML = `Humidity: ${data1.main.humidity}%`;
                        todayWind.innerHTML = `Wind: ${Math.round(data2.daily.wind_speed_10m_max[2])} km/h`;
                        // Similarly updating yeterday
                        yesterdayLabel.innerHTML = formatWeatherDay(Math.floor((Date.now() - 86400000) / 1000));
                        yesterdayDate.innerHTML = formatDate(Date.now() - 86400000);
                        yesterdayIcon.src = `${getWeatherIcon(data2.daily.weather_code[1])}`;
                        yesterdayTempMain.innerHTML = `${Math.round(data2.daily.temperature_2m_max[1])}°C`;
                        yesterdayTempLow.innerHTML = `Low: ${Math.round(data2.daily.temperature_2m_min[1])}°C`;
                        yesterdayTempHigh.innerHTML = `High: ${Math.round(data2.daily.temperature_2m_max[1])}°C`;
                        yesterdayHumidity.innerHTML = `Humidity: ${data2.daily.relative_humidity_2m_mean[1]}%`;
                        yesterdayWind.innerHTML = `Wind: ${Math.round(data2.daily.wind_speed_10m_max[1])} km/h`;
                        // Similarly updating day before yesterday
                        dbyLabel.innerHTML = formatWeatherDay(Math.floor((Date.now() - 2 * 86400000) / 1000));
                        dbyDate.innerHTML = formatDate(Date.now() - 2 * 86400000);
                        dbyIcon.src = `${getWeatherIcon(data2.daily.weather_code[0])}`;
                        dbyTempMain.innerHTML = `${Math.round(data2.daily.temperature_2m_max[0])}°C`;
                        dbyTempLow.innerHTML = `Low: ${Math.round(data2.daily.temperature_2m_min[0])}°C`;
                        dbyTempHigh.innerHTML = `High: ${Math.round(data2.daily.temperature_2m_max[0])}°C`;
                        dbyHumidity.innerHTML = `Humidity: ${data2.daily.relative_humidity_2m_mean[0]}%`;
                        dbyWind.innerHTML = `Wind: ${Math.round(data2.daily.wind_speed_10m_max[0])} km/h`;
                        // Similarly updating tomorrow
                        tomorrowLabel.innerHTML = formatWeatherDay(Math.floor((Date.now() + 86400000) / 1000));
                        tomorrowDate.innerHTML = formatDate(Date.now() + 86400000);
                        tomorrowIcon.src = `${getWeatherIcon(data2.daily.weather_code[3])}`;
                        tomorrowTempMain.innerHTML = `${Math.round(data2.daily.temperature_2m_max[3])}°C`;
                        tomorrowTempLow.innerHTML = `Low: ${Math.round(data2.daily.temperature_2m_min[3])}°C`;
                        tomorrowTempHigh.innerHTML = `High: ${Math.round(data2.daily.temperature_2m_max[3])}°C`;
                        tomorrowHumidity.innerHTML = `Humidity: ${data2.daily.relative_humidity_2m_mean[3]}%`;
                        tomorrowWind.innerHTML = `Wind: ${Math.round(data2.daily.wind_speed_10m_max[3])} km/h`;
                        // Similarly updating day after tomorrow
                        datLabel.innerHTML = formatWeatherDay(Math.floor((Date.now() + 2 * 86400000) / 1000));
                        datDate.innerHTML = formatDate(Date.now() + 2 * 86400000);
                        datIcon.src = `${getWeatherIcon(data2.daily.weather_code[4])}`;
                        datTempMain.innerHTML = `${Math.round(data2.daily.temperature_2m_max[4])}°C`;
                        datTempLow.innerHTML = `Low: ${Math.round(data2.daily.temperature_2m_min[4])}°C`;
                        datTempHigh.innerHTML = `High: ${Math.round(data2.daily.temperature_2m_max[4])}°C`;
                        datHumidity.innerHTML = `Humidity: ${data2.daily.relative_humidity_2m_mean[4]}%`;
                        datWind.innerHTML = `Wind: ${Math.round(data2.daily.wind_speed_10m_max[4])} km/h`;
                        searchInput.value = "";
                    })
                    .catch(err => {
                        cityName.innerHTML = "City Not Found";
                        citySubtitle.innerHTML = "Please try again";
                        searchInput.value = "";
                        cityName.style.fontSize = "2rem";
                        cityName.style.color = "red";
                        console.log('Error fetching forecast data:', err);
                    });
            })
            .catch(err => {
                cityName.innerHTML = "City Not Found";
                citySubtitle.innerHTML = "Please try again";
                searchInput.value = "";
                cityName.style.fontSize = "2rem";
                cityName.style.color = "red";
                console.log('Error fetching weather data:', err);
            });
    });

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchBtn.click();
        }
    });
    function formatWeatherDay(timestamp) {
        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        const date = new Date(timestamp * 1000);
        return days[date.getDay()];
    }

    function formatDate(timestamp) {
        const date = new Date(timestamp);
        const options = { day: "numeric", month: "short", year: "numeric" };
        return date.toLocaleDateString(undefined, options);
    }


    function getWeatherIcon(code) {
        if (code === 0 || code === 1) {
            return `./assets/01d.svg`;
        }
        else if (code === 2) {
            return `./assets/03d.svg`;
        }
        else if (code === 3) {
            return `./assets/04d.svg`;
        }
        else if (code === 45 || code === 48) {
            return `./assets/fog.svg`;
        }
        else if ([51, 53, 55, 56, 57].includes(code)) {
            return `./assets/09d.svg`;
        }
        else if ([61, 63, 65, 66, 67].includes(code)) {
            return `./assets/10d.svg`;
        }
        else if ([71, 73, 75, 77, 85, 86].includes(code)) {
            return `./assets/13n.svg`;
        }
        else if ([80, 81, 82].includes(code)) {
            return `./assets/11d.svg`;
        }
        return `./assets/01d.svg`;
    }
    function getWeatherIcontoday(code) {
        if (code === '01d') {
            return `./assets/01d.svg`;
        }
        else if (code === '01n') {
            return `./assets/01n.svg`;
        }
        else if (code === '02d') {
            return `./assets/02d.svg`;
        }
        else if (code === '02n') {
            return `./assets/02n.svg`;
        }
        else if (code === '03d' || code === '03n') {
            return `./assets/03d.svg`;
        }
        else if (code === '04d' || code === '04n') {
            return `./assets/04d.svg`;
        }
        else if (code === '09d' || code === '09n') {
            return `./assets/09d.svg`;
        }
        else if (code === '10d') {
            return `./assets/10d.svg`;
        }
        else if (code === '10n') {
            return `./assets/10n.svg`;
        }
        else if (code === '11d' || code === '11n') {
            return `./assets/11d.svg`;
        }
        else if (code === '13d' || code === '13n') {
            return `./assets/13n.svg`;
        }
        else if (code === '50d' || code === '50n') {
            return `./assets/fog.svg`;
        }
        return `./assets/01d.svg`;
    }
});