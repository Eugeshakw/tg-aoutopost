import requests
import time

# Прокси для подключения
proxy = "http://user-Test2_pool-1:rdO1WJwcrV6S@resi.proxiware.com:8085"
url = "https://api.myip.com/"

# Настройка прокси для запросов
proxies = {
    "http": proxy,
    "https": proxy
}

try:
    # Засекаем время до отправки запроса
    start_time = time.time()

    # Отправляем запрос с прокси
    print(f"Отправляем запрос через прокси: {proxy}")
    response = requests.get(url, proxies=proxies)
    
    # Засекаем время после получения ответа
    end_time = time.time()

    # Расчет времени ответа (задержки)
    elapsed_time = end_time - start_time

    # Проверка успешности запроса
    if response.status_code == 200:
        print("Ответ от API:", response.json())
        print(f"Задержка при использовании прокси: {elapsed_time:.2f} секунд")
    else:
        print(f"Ошибка при запросе, код статуса: {response.status_code}")

except requests.exceptions.RequestException as e:
    print(f"Ошибка запроса: {e}")