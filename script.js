const { ReturnDocument } = require("mongodb");

class weatherwidget{
    constructor(){
        this.apikey='YOUR_API_KEY_HERE';
        this.baseUrl='https://api.openweathermap.org/data/2.5';
        this.geoApiUrl= 'https://api.openweathermap.org/geo/1.0/direct';

        this.currentUnit='metric'; 
        this.defaultCity='India'; 
        this.updateInterval='600000';

        this.elements={
            cityInput: document.getElementById('city-input'),
            searchBtn: document.getElementById('search-Btn'),
            locationBtn: document.getElementById('location-Btn'),
            unitBtns: document.querySelectorAll('.unit-btn'),
            cityName: document.getElementById('current-date'),
            currentDate: document.getElementById('current-date'),
            weatherDescription: document.getElementById('weather-description'),
            currentTemp: document.getElementById('current-temp'),
            tempUnit: document.getElementById('temp-unit'),
            feelsLike: document.getElementById('feels-like'),
            feelsUnit: document.getElementById('feels-unit'),
            windspeed: document.getElementById('wind-speed'),
            windUnit: document.getElementById('wind-unit'),
            humidity: document.getElementById('humidity'),
            pressure: document.getElementById('pressure'),
            visibility: document.getElementById('visibility'),
            weathericon: document.getElementById('weather-icon'),
            forecastContainer: document.getElementById('forecast-conatiner'),
            apistatus: document.getElementById('api-status'),
            apiMessage: document.getElementById('api-message'),
            lastipdated: document.getElementById('last-updated') 
            
        };
        this.init();
     }
     init(){
        this.updateCurrentDate();

        this.elements.searchBtn.addEventListener('click',() => this.searchWeather());
        this.elements.locationBtn.addEventListener('click',() => this.getLocationWeather());
        this.elements.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'ENTER') this.searchWeather();
        });

        this.elements.unitBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.toggleUnits(e.target));
        });

        this.getWeatherByCity(this.defaultCity);

        setInterval(() => {
            if (this.currentCity){
                this.getWeatherByCity(this.currentCity);
            }
        }, this.updateInterval);
    }

    updateCurrentDate() {
        const now = new Date();
        const options = {
            weekday:'long',
            year:'numeric' ,
            month:'long',
            day:'numeric',
            hour:'2-digit',
            minute:'2-digit'

        };
        this.elements.currentDate.textContent =now.toLocaleDateString('en-US',options);
    }
    async getWeatherByCity(City){
        try{
            this.showloading(true);
            this.setApistatus('loading','Fetching weather data...');

            const geoResponse =await fetch(
                `${this.geoApiUrl}?q=${encodeURIComponent(city)}&limit=1&appid=${this.apiKey}`

            );
            if(!geoResponse.ok){
                throw new Error('city not found');
            }
            const geoData = await geoResponse.json();
            if (!geoData || geoData.length === 0) {
                throw new Error ('city not found');
            }
            const weatherResponse = await fetch(
                 `${this.baseUrl}/weather?lat=${lat}&lon=${lon}&units=${this.currentUnit}&appid=${this.apiKey}`
            );

            const forecastResponse = await fetch(
                `${this.baseUrl}/forecast?lat=${lat}&lon=${lon}&units=${this.currentUnit}&appid=${this.apiKey}`
            );
            if (!weatherResponse.ok || !forecastResponse.ok){
                  throw new Error('weather data unavailable');
            }
            const weatherData=await weatherResponse.json();
            const forecastData=await forecastResponse.json();
            
            this.updateCurrentWeather(weatherData,Name,country);
            this.updateForecastweather(forecastData);

            this.updateLastUpdated();

            this.setApistatus('online','connected to OpenWeather API');
        } catch(error){
            console.error('Error fetching weather:',error);
            this.setApistatus('offline',`Error: ${error.message}`);
            this.showError(error.message);
        }finally{
            this.showloading(false);
        }
    }
    async getWeatherBylocation(){
        if(!navigator.geolocation){
            this.showError('Geolocation is not supported by your browser');
            return
        }
        this.setApistatus('loading','detecting your location...');

        navigator.geolocation.getCurrentPosition(
            async(position) => {
                try{
                    const{latitude,longitude}=position.coords;

                    const response=await fetch(
                        `${this.baseurl}/forecast?lat=${latitude}&lon=$(longitute)&units=$(this.currentunit}&appid=${this.apikey}`
                    );
                    const forecastResponse=await fetch(
                        `${this.baseurl}/forecast?lat=${latitude}&lon=$(longitute)&units=$(this.currentunit}&appid=${this.apikey}`
                    );
                    if(!response.ok||!forecastResponse.ok){
                        throw new Error('weather data unavailable');
                    }
                    const weatherData=await response.json();
                    const forecastData=await forecastResponse.json();

                    this.updateCurrentWeather(weatherData,weatherData.Name,weatherData.sys.country);
                    this.updateForecastweather(forecastData);            
                    this.updateLastUpdated();
                    
                    this.elements.cityInput.value=weatherData.Name;
                    this.currentCity=weatherData.Name;

                    this.setApistatus('online','connected to openWeatherMap API');

                } catch (error){
                    console.error('Error:',error);
                    this.setApistatus('offline',`Error:${error.message}`);
                this.showError(error.message);
                }
            },
            (error)=>{
                let errorMessage='unable to retrieve your location';
                if(error.code === error.PERMISSION_DENIED){
                    errorMessage = 'location access denied.please enable loaction services.';
                }
                this.showError(errorMessage);
                this.setApistatus('offline',errorMessage);
            }
        );
    }
    updateCurrentWeather(data,cityName,country){
        this.elements.cityName.textContent=`${cityName},${country}`;

        this.elements.currentTemp.textContent=Math.round(data.main.temp);
        this.elements.feelsLike.textContent=Math.round(data.main.feels_like);

        const description=data.weather[0].description;
        this.elements.weatherDescription.textContent=description;

        this.updateWeatherIcon(data.weather[0].icon,data.weather[0].main);

        this.elements.windspeed.textContent=Math.round(data.wind.speed);
        this.elements.humidity.textContent=data.main.humidity;
        this.elements.pressure.textContent=data.main.pressure;

        if (this.currentUnit ==='metric'){
            this.elements.visibility.textcontent=(data.visibility/1000).toFixed(1);
        }else{
            this.elements.visibility.textContent=(data.visibility/1609).toFixed(1);
        }
        }
        updateForecast(data){
            this.elements.forecastContainer.innerHTML='';

            const dailyForecasts=[];
            const today=new DataTransfer().toDateString();
            data.list.forEach(item =>{
                const forecastDate=new Date(item.dt*1000);
                const forecastTime=forecastDate.getHours();

                if(forecastTime === 12 && forecastDate.toDateString() !== today){
                    dailyForecasts.push(item);

                    if(dailyForecasts.length >= 5) return;
                }
            });
            if(dailyForecasts.length < 5){
                const seenDays=new setImmediate();
                data.list.forEach(item =>{
                    const forecastDate= new Date(item.dt *1000).toDateString();
                    if(!seenDays.has(forecastDate)&& forecastDate !== today){
                        dailyForecasts.push(item);
                        seenDays.add(forecastDate);
                    }
                });
            }
            dailyForecasts.slice(0,5),forEach(forecast =>{
                const forecastDate=new Date(forecast.dt *1000);
                const dayName=forecastDate.toLocaleDateString('en-US',{weekday:'short'});
                const datestring = forecastDate.toLocaleDateString('en-US',{month: 'short',day:'numeric'});
                const tempHigh=Math.round(forecast.main.temp_max);
                const tempLow=Math.round(forecasr.main.temp_min);

                const forecastCard=document.createElement('div');
                forecastCard.className='forecast-card';
                forecast.innerHTML=
                      <><div class="forecast-date">${dayName},${datestring}</div>
                      <div class="forecast-icon">${this.getWeatherIconHTML(forecast.weather[0].icon, forecast.weather[0].main)}</div>
                      <div class="forecast-temp">
                        <span class="temp-high">${tempHigh}°</span>
                        <span class="temp-low">${tempLow}°</span>
                      </div>
                      <div class="forecast-description">${forecast.weather[0].description}</div>;
                      </>  
                      this.elements.forecastContainer.appendChild(forecastCard);
                    });
        }
        updateWeatherIcon(iconcode,weatherMain){
            const iconMap={
                '01d':'fas fa-sun',
                '01n':'fas fa-moon',
                '02d':'fas fa-cloud-sun',
                '02n':'fas fa-cloud-moon',
                '03d':'fas fa-cloud',
                '03n':'fas fa-cloud',
                '04d':'fas fa-cloud',
                '04n':'fas fa-cloud',
                '09d':'fas fa-cloud-rain',
                '09n':'fas fa-cloud-rain',
                '10d':'fas fa-cloud-sun-rain',
                '10n':'fas fa-cloud-moon-rain',
                '11d':'fas fa-bolt',
                '11n':'fas fa-bolt',
                '13d':'fas fa-snowflake',
                '13n':'fas fa-snowflake',
                '50d':'fas fa-smog',
                '50n':'fas fa-smog'
            };
            const iconClass=iconMap[iconCode] || 'fas fa-cloud';
            this.elements.weathericon.innerHTML=`<i class="$(iconClass)"></i>`;
        }
        getWeatherIconHTML(iconCode,weatherMain){
            const iconMap={
                '01d':'fas fa-sun',
                '01n':'fas fa-moon',
                '02d':'fas fa-cloud-sun',
                '02n':'fas fa-cloud-moon',
                '03d':'fas fa-cloud',
                '03n':'fas fa-cloud',
                '04d':'fas fa-cloud',
                '04n':'fas fa-cloud',
                '09d':'fas fa-cloud-rain',
                '09n':'fas fa-cloud-rain',
                '10d':'fas fa-cloud-sun-rain',
                '10n':'fas fa-cloud-moon-rain',
                '11d':'fas fa-bolt',
                '11n':'fas fa-bolt',
                '13d':'fas fa-snowflake',
                '13n':'fas fa-snowflake',
                '50d':'fas fa-smog',
                '50n':'fas fa-smog'
            };
            const iconClass=iconMap[iconCode]||'fas fa-cloud';
            return `<i class="${iconClass}"></i>`;
        }
        toggleUnits(clickedBtn){
            this.elements.unitBtns.forEach(btn =>{
                btn.classList.remove('active');
            });
            clickedBtn.classList.add('active');

            this.currentUnit=clickedBtn.dataset.unit;

            if(this.currentUnit==='metric'){
                this.elements.tempUnit.textContent='°c';
                this.elements.feelsUnit.textContent='°c';
                this.elements.windUnit.textContent='m/s';
            }else{
                this.elements.tempUnit.textContent='°F';
                this.elements.feelsUnit.textContent='°F';
                this.elements.windUnit.textContent='mph'
            }

            if(this.currentCity){
                this.getWeatherByCity(this.currentCity);
            }
        }
        searchWeather(){
            const city=this.elements.cityInput.value.trim();
            if(city){
                this.getWeatherByCity(city);
            }else{
                this.showError('please enter a city name');
            }
        }
        getLocationWeather(){
            this.getWeatherBylocation();
        }
        setApistatus(status,message){
            const statusElement=this.elements.apistatus;
            const messageElement=this.elements.apiMessage;

            messageElement.textContent=message;
            statusElement.classList.remove('online','offline','loading');

            switch(status){
                case 'online':
                    statusElement.classList.add('online');
                    statusElement.style.background='#2ecc71';
                    break;
                case 'offline':
                    statusElement.classList.add('offline');
                    statusElement.style.background='#e74c3c';
                    break;
                case 'loading':
                statusElement.classList.add('loading');
                statusElement.style.background='#f39c12';
                statusElement.style.animation='pulse is infinite';
                break;        
            }
        }
        updateLastUpdated(){
            const now=new Date();
            const timestring=now.toLocaleDateString('en-US',{
                hour:'2-digit',
                minute:'2-digit',
                second:'2-digit'
            });
            this.elements.lastUpdated.textcontext=timestring;
        }
        showloading(isloading){
            const buttons=[this.elements.searchBtn,this.elements.locationBtn];

            if(isloading){
                buttons.forEach(btn =>{
                    btn.innerHTML=`<i class="fas fa-spinner fa-spin"></i>loading...`;
                    btn.disabled=true;
                });
            }else{
                this.elements.searchBtn.innerHTML=`<i class="fas fa-search"></i> Search`;
                this.elements.locationBtn.innerHTML=`<i class='fas fa-location-arrow"></i> Use My Location`;
                buttons.forEach(btn => btn.disabled=false);
            }
        }
        showError(message){
            let errorE1=document.querySelector('.error-message');
            if(!errorE1){
                errorE1=document.createElement('div');
                errorE1.className='error-message';
                document.querySelector('.search-section').appendChild(errorE1);
            }
            errorE1.textContent=message;
            errorE1.style.color='#e74c3c';
            errorE1.style.padding='10px';
            errorE1.style.marginTop='10px';
            errorE1.style.backgroundColor='#ffebee';
            errorE1.style.borderRadius='8px';
            errorE1.style.border='1px solid #e74c3c';

            setTimeout(()=>{
                if(errorE1 && errorE1.parentNode){
                    errorE1.parentNode.removeChild(errorE1);
                }
            },5000);
        
        }
      
}
document.addEventListener('DOMContentLoaded',()=>{
    const weatherwidget =new weatherwidget();
    const style=document.createElement('style');
    style.textContent=`
          .error-message{
          transition:all 0.3s ease;
          animation;slideIn 0.3s ease;
          }
          @keyframes slideIn{
          from {
          opacity:0;
          tranform:translateY(0);
          }
        }
        button:display{
           opacity:0.7;
           cursor:not-allowed;
           transform:none!important;
        }
        .fa-spinner{
            margin-right:8px;
            }`;
            document.head.appendChild(style);
});
