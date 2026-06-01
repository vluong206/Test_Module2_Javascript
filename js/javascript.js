
const apiKey = "01373dc7cd1ed8f2481702127b0ef4d2";

let myChart = null; 

// Sự kiện tự động kích hoạt ngay khi trình duyệt tải xong toàn bộ trang HTML
window.onload = () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(getCurrentWeather, showError);
    } else {
        alert("Trình duyệt của bạn không hỗ trợ định vị vị trí.");
    }
};

//  LẤY DỮ LIỆU THỜI TIẾT TỪ VỊ TRÍ GPS (CỘT TRÁI) 

async function getCurrentWeather(position) {
    try {
        const lat = position.coords.latitude; 
        const lon = position.coords.longitude; 
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=vi`;

        const response = await fetch(url); 
        const data = await response.json(); 
        displayCurrentWeather(data); 
    } catch (error) {
        console.error("Lỗi lấy thời tiết định vị:", error);
    }
}

function displayCurrentWeather(data) {
    const temp = Math.round(data.main.temp); 

    document.getElementById("currentCity").innerText = `${data.name}, ${data.sys.country}`; 
    document.getElementById("currentTemp").innerText = `${temp}°C`; 
    document.getElementById("currentDesc").innerText = data.weather[0].description; 
    document.getElementById("currentFeels").innerText = `${Math.round(data.main.feels_like)}°C`; 
    document.getElementById("currentHumidity").innerText = `${data.main.humidity}%`; 
    document.getElementById("currentWind").innerText = `${data.wind.speed} m/s`; 
    document.getElementById("currentDate").innerText = new Date().toLocaleString("vi-VN"); 
    
    document.getElementById("currentHumidityFill").style.width = `${data.main.humidity}%`;

    // Cập nhật ảnh đám mây 3D Fluent theo nhiệt độ cho khung bên trái
    updateFluentIcon(data.weather[0].main, temp, "currentIcon");

    // Thay đổi nền đồ họa vector sinh động tương ứng cho khung bên trái
    changeCardBackground(data.weather[0].main, "currentCard");
    createTempChart(data.main.temp);
}

//  TRA CỨU THỜI TIẾT THEO TÊN THÀNH PHỐ KHÁC 

document.getElementById("searchBtn").addEventListener("click", searchWeather);
document.getElementById("cityInput").addEventListener("keypress", (e) => {
    if (e.key === "Enter") searchWeather(); 
});

async function searchWeather() {
    const city = document.getElementById("cityInput").value.trim(); 

    if (city === "") {
        alert("Vui lòng nhập địa điểm.");
        return; 
    }

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=vi`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.cod != 200) {
            alert("Không tìm thấy địa điểm. Hãy thử nhập tên tiếng Anh không dấu (VD: Hanoi, Da Nang...).");
            return;
        }

        displaySearchWeather(data); 
    } catch (error) {
        console.error("Lỗi khi tìm kiếm thành phố:", error);
    }
}

function displaySearchWeather(data) {
    const temp = Math.round(data.main.temp);

    document.getElementById("searchCity").innerText = `${data.name}, ${data.sys.country}`;
    document.getElementById("searchTemp").innerText = `${temp}°C`;
    document.getElementById("searchDesc").innerText = data.weather[0].description;
    document.getElementById("searchFeels").innerText = `${Math.round(data.main.feels_like)}°C`;
    document.getElementById("searchHumidity").innerText = `${data.main.humidity}%`;
    document.getElementById("searchWind").innerText = `${data.wind.speed} m/s`;
    document.getElementById("searchDate").innerText = new Date().toLocaleString("vi-VN");

    document.getElementById("searchHumidityFill").style.width = `${data.main.humidity}%`;

    // CẬP NHẬT
    document.getElementById("searchIconWrapper").classList.remove("hide-initially");

    // ảnh đám mây 3D 
    updateFluentIcon(data.weather[0].main, temp, "searchIcon");

    // Thay đổi nền đồ họa vector sinh động tương ứng cho khung bên phải
    changeCardBackground(data.weather[0].main, "searchCard");
    createTempChart(data.main.temp);
}

//TRÍCH XUẤT ẢNH ĐÁM MÂY 
function updateFluentIcon(weatherMain, temp, imgId) {
    const imgElement = document.getElementById(imgId);
    let iconUrl = "";

    switch (weatherMain) {
        case "Clear":
            iconUrl = "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Sun/3D/sun_3d.png";
            break;
        case "Rain":
        case "Drizzle":
            iconUrl = "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Cloud%20with%20rain/3D/cloud_with_rain_3d.png";
            break;
        case "Thunderstorm":
            iconUrl = "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Cloud%20with%20lightning%20and%20rain/3D/cloud_with_lightning_and_rain_3d.png";
            break;
        case "Snow":
            iconUrl = "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Cloud%20with%20snow/3D/cloud_with_snow_3d.png";
            break;
        case "Clouds":
            iconUrl = "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Sun%20behind%20cloud/3D/sun_behind_cloud_3d.png";
            break;
        default:
            iconUrl = "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Cloud/3D/cloud_3d.png";
            break;
    }

    imgElement.src = iconUrl;

    // Thiết lập hào quang Neon đổi màu động theo nhiệt độ:
    if (temp < 22) {
        imgElement.style.filter = "drop-shadow(0 8px 20px rgba(0, 210, 255, 0.6))";
    } else if (temp >= 22 && temp <= 30) {
        imgElement.style.filter = "drop-shadow(0 8px 20px rgba(255, 170, 0, 0.55))";
    } else {
        imgElement.style.filter = "drop-shadow(0 8px 20px rgba(255, 51, 51, 0.65))";
    }
}

// THAY ĐỔI HÌNH NỀN SANG DẠNG ĐỒ HỌA VECTOR

function changeCardBackground(weather, cardId) {
    let image = "";
    const card = document.getElementById(cardId); 

    const sunEffect = card.querySelector(".sun");
    const rainEffect = card.querySelector(".rain");
    const snowEffect = card.querySelector(".snow");

    sunEffect.style.display = "none";
    rainEffect.style.display = "none";
    snowEffect.style.display = "none";

    switch (weather) {
        case "Clear":
            image = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80";
            sunEffect.style.display = "block"; 
            break;
        case "Clouds":
            image = "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=800&q=80";
            break;
        case "Rain":
        case "Drizzle":
        case "Thunderstorm":
            image = "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=800&q=80";
            rainEffect.style.display = "block"; 
            break;
        case "Snow":
            image = "https://images.unsplash.com/photo-1533158326339-7f3cf2404354?auto=format&fit=crop&w=800&q=80";
            snowEffect.style.display = "block"; 
            break;
        default:
            image = "https://images.unsplash.com/photo-1618005198143-e5283b519a7f?auto=format&fit=crop&w=800&q=80";
            break;
    }

    card.style.backgroundImage = `url('${image}')`;
}

// KHỞI TẠO ĐỒ THỊ NHIỆT ĐỘ BẰNG CHART.JS 

function createTempChart(temp) {
    const ctx = document.getElementById("tempChart").getContext("2d");

    if (myChart !== null) {
        myChart.destroy();
    }

    myChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: ["6h", "9h", "12h", "15h", "18h", "21h"],
            datasets: [{
                label: "Dự báo nhiệt độ ước tính trong ngày (°C)",
                data: [
                    Math.round(temp - 2),
                    Math.round(temp - 1),
                    Math.round(temp),
                    Math.round(temp + 1),
                    Math.round(temp - 1),
                    Math.round(temp - 2)
                ],
                borderColor: "rgba(255, 99, 132, 1)",
                backgroundColor: "rgba(255, 99, 132, 0.2)",
                borderWidth: 3,
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: 'white' } }
            },
            scales: {
                y: {
                    ticks: { color: 'white' },
                    grid: { color: 'rgba(255,255,255,0.1)' }
                },
                x: {
                    ticks: { color: 'white' },
                    grid: { color: 'rgba(255,255,255,0.1)' }
                }
            }
        }
    });
}

//  BẬT TẮT CHẾ ĐỘ NỀN TỐI (DARK MODE) 
document.getElementById("darkModeBtn").addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
});

//  PHẦN BÁO LỖI HỆ THỐNG ĐỊNH VỊ TOÀN CẦU 
function showError(error) {
    document.getElementById("currentCity").innerText = "Không thể lấy vị trí tự động";
    switch (error.code) {
        case 1: alert("Bạn từ chối quyền định vị. Vui lòng sử dụng ô tra cứu ở bên phải."); break;
        case 2: alert("Mạng internet lỗi hoặc phần cứng không tìm thấy dữ liệu vị trí."); break;
        case 3: alert("Yêu cầu định vị quá thời gian phản hồi cho phép."); break;
        default: alert("Đã xảy ra lỗi định vị không xác định."); break;
    }
}