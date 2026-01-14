
function showError(message) {
  // Xử lý error hiển thị cho user
  document.getElementById("cityDisplay").textContent = "Error";
  document.getElementById("tempDisplay").textContent = message;
}
async function Test(city) {
  try {
  const response = await fetch(  `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=df07563fcc5dfd353df2b03e035033a0&units=metric`
);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    const data = await response.json();
      
       
        temp = data.main.temp; 
        humidity = data.main.humidity;
        speed = data.wind.speed;
        desc = data.weather[0].description;
      
  document.getElementById("cityDisplay").textContent = city;
  document.getElementById("tempDisplay").textContent = `🌡 ${temp} °C`;
  document.getElementById("humidityDisplay").textContent = `💧 ${humidity}%`;
  document.getElementById("weatherEmoji").textContent = desc;
                

 
  } catch (error) {
    console.error("Error fetching weather:", error);
    showError(err);
  }
} 
  document.getElementById("myBtn").addEventListener("click", () =>{
              const city = document.getElementById("cityInput").value.trim();
              console.log(city); 
               Test(city); 

   })



