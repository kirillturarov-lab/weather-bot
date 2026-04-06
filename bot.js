const axios = require('axios');
require('dotenv').config();

// Простая реализация без лишних библиотек
const TOKEN = process.env.TELEGRAM_TOKEN;
let lastUpdateId = 0;

console.log('🤖 Бот запущен...');

// Функция отправки сообщения
async function sendMessage(chatId, text) {
    try {
        await axios.post(`https://telegg.orbiter.host/bot${TOKEN}/sendMessage`, {
            chat_id: chatId,
            text: text,
            parse_mode: 'Markdown'
        });
    } catch (error) {
        console.log('Ошибка отправки:', error.message);
    }
}

// Функция получения обновлений
async function getUpdates() {
    try {
        const response = await axios.get(`https://telegg.orbiter.host/bot${TOKEN}/getUpdates`, {
            params: {
                offset: lastUpdateId + 1,
                timeout: 30
            }
        });
        
        const updates = response.data.result;
        
        for (const update of updates) {
            lastUpdateId = update.update_id;
            
            if (update.message && update.message.text) {
                const chatId = update.message.chat.id;
                const text = update.message.text.trim();
                
                console.log(`Получено: ${text}`);
                
                if (text === '/start') {
                    await sendMessage(chatId, '🌤 Привет! Напиши название города, чтобы узнать погоду.');
                } else if (!text.startsWith('/')) {
                    await sendMessage(chatId, `🔍 Ищу погоду для *${text}*...`);
                    
                    try {
                        const weather = await axios.get(`https://wttr.in/${encodeURIComponent(text)}?format=%l:+%t,+%w,+%h&lang=ru`);
                        await sendMessage(chatId, `🌍 *Погода:*\n${weather.data}`);
                    } catch (error) {
                        await sendMessage(chatId, `❌ Город *${text}* не найден. Попробуй на английском.`);
                    }
                }
            }
        }
        
    } catch (error) {
        // Игнорируем ошибки соединения
        if (error.code !== 'ETIMEDOUT' && error.code !== 'ECONNRESET') {
            console.log('Ошибка:', error.message);
        }
    }
}

// Запускаем цикл получения сообщений
setInterval(() => {
    getUpdates();
}, 1000);

console.log('✅ Бот работает через telegg.orbiter.host');