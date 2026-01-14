// KHÔNG dùng biến global - tất cả state được quản lý trong scope

async function getWeatherData(city) {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=df07563fcc5dfd353df2b03e035033a0&units=metric`
    );
    
    if (!response.ok) {
      throw new Error(`City not found: ${response.status}`);
    }
    
    const data = await response.json();
    
    // TRẢ VỀ data thay vì gán biến global
    return {
      temp: data.main.temp,
      humidity: data.main.humidity,
      speed: data.wind.speed,
      desc: data.weather[0].description,
      city: data.name // Dùng tên city từ API (có thể khác input)
    };
    
  } catch (error) {
    console.error("Error fetching weather:", error);
    throw error; // Đẩy error lên cho caller xử lý
  }
}

function updateUI(weatherData) {
  // Tách riêng logic DOM manipulation
  document.getElementById("cityDisplay").textContent = weatherData.city;
  document.getElementById("tempDisplay").textContent = `🌡 ${weatherData.temp} °C`;
  document.getElementById("humidityDisplay").textContent = `💧 ${weatherData.humidity}%`;
  document.getElementById("weatherEmoji").textContent = weatherData.desc;
}

function showError(message) {
  // Xử lý error hiển thị cho user
  document.getElementById("cityDisplay").textContent = "Error";
  document.getElementById("tempDisplay").textContent = message;
}

// Event handling - ĐÚNG flow
document.getElementById("myBtn").addEventListener("click", async (event) => {
  event.preventDefault(); // Ngăn form submit nếu có
  
  const cityInput = document.getElementById("cityInput");
  const city = cityInput.value.trim();

  
  if (!city) {
    showError("Please enter a city name");
    return;
  }
  
  try {
    // 1. Lấy data từ API
    const weatherData = await getWeatherData(city);
    
    // 2. Cập nhật UI với data nhận được
    updateUI(weatherData);
    
    // 3. Reset input (UX tốt)
    cityInput.value = "";
    
  } catch (error) {
    showError(error.message);
  }
});

// KHÔNG gọi hàm getWeatherData ngay khi load!
// Chỉ gọi khi user click