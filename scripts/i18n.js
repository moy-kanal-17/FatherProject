// scripts/i18n.js
export const i18n = {
  uz: {
    appTitle: "O'qlar — Test",
    appDesc: "Tilni tanlang va ro'yxatdan o'tib testni boshlang.",
    firstName: "Ism",
    lastName: "Familiya",
    job: "Lavozim",
    startQuiz: "Testni boshlash",
    timerNote: "Vaqt tugaganda test avtomatik yakunlanadi.",
    previous: "Ortga",
    next: "Keyingi",
    finish: "Tugadi",
    resultTitle: "Natija",
    downloadPdf: "PDF ni yuklab olish",
    restart: "Qayta boshlash",
    passed: "O'TDINGIZ",
    failed: "QAYTADAN SINAB KO'RING",
    scoreLabel: "Ball",
    percentageLabel: "Foiz",
    dateLabel: "Sana",
    durationLabel: "Muddat",
    defaultDurationText: "30 daqiqa"
  },
  ru: {
    appTitle: "Тест по стрелкам",
    appDesc: "Выберите язык и зарегистрируйтесь, чтобы начать тест.",
    firstName: "Имя",
    lastName: "Фамилия",
    job: "Должность",
    startQuiz: "Начать тест",
    timerNote: "Когда время истечёт, тест завершится автоматически.",
    previous: "Назад",
    next: "Далее",
    finish: "Завершить",
    resultTitle: "Результат",
    downloadPdf: "Скачать PDF",
    restart: "Перезапустить",
    passed: "ПРОШЛИ",
    failed: "НЕ ПРОШЛИ",
    scoreLabel: "Баллы",
    percentageLabel: "Процент",
    dateLabel: "Дата",
    durationLabel: "Длительность",
    defaultDurationText: "30 минут"
  }
};

export function t(lang, key) {
  return (i18n[lang] && i18n[lang][key]) || i18n['uz'][key] || key;
}
