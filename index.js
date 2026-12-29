const container = document.querySelector('.container');
const search= document.querySelector('.search-box button');
const weatherBox = document.querySelector('.weather-box');
const weatherDetails = document.querySelector('.weather-details');
const error404 = document.querySelector('.not-found');

// Open-Meteo: gratuito e sem chave de API.
// Devolve os dados no mesmo formato que o restante do código já usa.
const weatherByCode = (code) => {
    const table = {
        0: ['Clear', 'clear sky'], 1: ['Clear', 'mainly clear'], 2: ['Clouds', 'partly cloudy'], 3: ['Clouds', 'overcast clouds'],
        45: ['Haze', 'fog'], 48: ['Haze', 'rime fog'],
        51: ['Rain', 'light drizzle'], 53: ['Rain', 'drizzle'], 55: ['Rain', 'heavy drizzle'],
        56: ['Rain', 'freezing drizzle'], 57: ['Rain', 'freezing drizzle'],
        61: ['Rain', 'light rain'], 63: ['Rain', 'moderate rain'], 65: ['Rain', 'heavy rain'],
        66: ['Rain', 'freezing rain'], 67: ['Rain', 'freezing rain'],
        71: ['Snow', 'light snow'], 73: ['Snow', 'snow'], 75: ['Snow', 'heavy snow'], 77: ['Snow', 'snow grains'],
        80: ['Rain', 'light showers'], 81: ['Rain', 'showers'], 82: ['Rain', 'heavy showers'],
        85: ['Snow', 'snow showers'], 86: ['Snow', 'heavy snow showers'],
        95: ['Rain', 'thunderstorm'], 96: ['Rain', 'thunderstorm with hail'], 99: ['Rain', 'thunderstorm with hail'],
    };
    const [main, description] = table[code] || ['', ''];
    return { main, description };
};

async function getWeather(query) {
    const [name, country] = query.split(',').map(part => part.trim());
    const filter = country && country.length === 2 ? `&countryCode=${country.toUpperCase()}` : '';
    const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1${filter}`)
        .then(response => response.json());

    if (!geo.results || !geo.results.length)
        return { cod: '404' };

    const { latitude, longitude } = geo.results[0];
    const data = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`)
        .then(response => response.json());

    return {
        weather: [weatherByCode(data.current.weather_code)],
        main: { temp: data.current.temperature_2m, humidity: data.current.relative_humidity_2m },
        wind: { speed: data.current.wind_speed_10m },
    };
}

search.addEventListener('click', () =>{

    const city = document.querySelector('.search-box input').value;

    if (city === '')
        return;

    getWeather(city)
        .then(json => {

            if (json.cod === '404') {
                container.style.height = '400px';
                weatherBox.style.display = 'none';
                weatherDetails.style.display = 'none';
                error404.style.display = 'block';
                error404.classList.add('fadeIn');
                return;
            }

            error404.style.display = 'none';
            error404.classList.remove('fadeIn');

            const image = document.querySelector('.weather-box img');
            const temperature = document.querySelector('.weather-box .temperature');
            const description = document.querySelector('.weather-box .description');
            const humidity = document.querySelector('.weather-details .humidity span');
            const wind = document.querySelector('.weather-details .wind span');

            switch (json.weather[0].main) {
                case 'Clear':
                    image.src = 'images/clear.png';
                    break;

                case 'Rain':
                    image.src = 'images/rain.png';
                    break;

                case 'Snow':
                    image.src = 'images/snow.png';
                    break;

                case 'Clouds':
                    image.src = 'images/cloud.png';
                    break;

                case 'Haze':
                    image.src = 'images/mist.png';
                    break;

                default:
                    image.src = '';
            }

            temperature.innerHTML = `${parseInt(json.main.temp)}<span>°C</span>`;
            description.innerHTML = `${json.weather[0].description}`;
            humidity.innerHTML = `${json.main.humidity}%`;
            wind.innerHTML = `${parseInt(json.wind.speed)}Km/h`;

            weatherBox.style.display = '';
            weatherDetails.style.display = '';
            weatherBox.classList.add('fadeIn');
            weatherDetails.classList.add('fadeIn');
            container.style.height = '590px';


        });


});
