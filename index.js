
function showError(message) {
  // Xử lý error hiển thị cho user
  document.getElementById("cityDisplay").textContent = "Error";
  document.getElementById("tempDisplay").textContent = message;
}
async function getWeatherData(city) {
  try {
  const response = await fetch( `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=df07563fcc5dfd353df2b03e035033a0&units=metric`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    const data = await response.json();
       console.log(data);
      return { 
        temp : data.main.temp ,
        humidity : data.main.humidity,
        speed : data.wind.speed,
        desc : data.weather[0].description,
      };

 
  } catch (error) {
    console.error("Error fetching weather:", error);
    showError(err);
  }

   }
  function updateUI(param){
   
  document.getElementById("cityDisplay").textContent = param.city;
  document.getElementById("tempDisplay").textContent = `🌡 ${param.temp} °C`;
  document.getElementById("humidityDisplay").textContent = `💧 ${param.humidity}%`;
  document.getElementById("weatherEmoji").textContent = param.desc;    
  
   switch (param.desc) {
      case "overcast clouds":
   document.getElementById("weatherIcon").textContent = "☀️";
        break;
    case "clear sky":
      document.getElementById("weatherIcon").textContent =   "☁️"
        break;
    case "clear sky":
      document.getElementById("weatherIcon").textContent =    "🌧️"
        break;
    case "clear sky":
     document.getElementById("weatherIcon").textContent =     "❄️"
        break;
    case "clear sky":
     document.getElementById("weatherIcon").textContent =    "☀️"
        break;    
     case "clear sky":
    document.getElementById("weatherIcon").textContent =     "☀️"
        break;   
      default:
         document.getElementById("weatherIcon").textContent =     "❄️"
        break;
    }          
  } 
  

  function setlastCity(weatherData){
   localStorage.setItem("WEATHERAPI",JSON.stringify(weatherData));     
  }
  function getlastcity(){
            let data = JSON.parse(localStorage.getItem("WEATHERAPI"));
            updateUI(data);
  }

 // Map weather condition to icons



  document.getElementById("myBtn").addEventListener("click",  async (event) =>{
      event.preventDefault(); 
              
              const city = document.getElementById("cityInput").value.trim();
              
              const weatherData = await getWeatherData(city);
              setlastCity(weatherData);
              updateUI(weatherData);
          
              
   });

      getlastcity();
   


