
const { chromium } = require('playwright');
const axios = require('axios');

// Настройки TestRail
const TESTRAIL_URL = 'https://lostnameqa.testrail.io/';
const USERNAME = 'lostname'; // Ваш логин в TestRail
const API_KEY = 'UglqSSo7lVYK./9zWd2X-.FhY7xL1DSRBD1uD/ML5'; // Ваш API-ключ
const RUN_ID = '3'; // ID тестового прогона в TestRail

async function sendResultToTestRail(testCaseId, statusId, comment) {
    const url = `${TESTRAIL_URL}add_result_for_case/${RUN_ID}/${testCaseId}`;
    const data = {
        status_id: statusId, // 1 - Passed, 5 - Failed
        comment: comment,
    };
    const config = {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Basic ' + Buffer.from(`${USERNAME}:${API_KEY}`).toString('base64'),
        },
    };

    try {
        await axios.post(url, data, config);
        console.log(`Результат отправлен для теста ${testCaseId}`);
    } catch (error) {
        console.error('Ошибка при отправке результата в TestRail:', error);
    }
}

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage();

    // Пример теста
    const testCaseId = 3; // Замените на ID теста в TestRail
    let statusId = 1; // Предполагаем, что тест пройдет успешно
    let comment = '';

    try {
        await page.goto('https://example.com'); // Замените на URL вашего тестируемого приложения
        // Ваши проверки
        const title = await page.title();
        if (title !== 'Expected Title') { // Замените на ваше условие
            statusId = 5; // Тест не прошел
            comment = 'Заголовок не совпадает';
        }
    } catch (error) {
        statusId = 5; // Тест не прошел
        comment = error.message;
    } finally {
        await sendResultToTestRail(testCaseId, statusId, comment);
        await browser.close();
    }
})();
