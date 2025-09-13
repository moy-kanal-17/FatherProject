// scripts/questions.js
// Each question contains: id, text: {uz, ru}, choices: [{uz, ru}], answer: index
export function getQuestions() {
  return [
    {
      id: "a1",
      text: { uz: "O‘q nimani anglatadi?", ru: "Что означает стрелка?" },
      choices: [
        { uz: "Yo‘nalishni ko‘rsatadi", ru: "Показывает направление" },
        { uz: "Rangni", ru: "Цвет" },
        { uz: "O‘lchovni", ru: "Размер" },
        { uz: "Obyektni yashirish", ru: "Скрыть объект" }
      ],
      answer: 0
    },
    {
      id: "a2",
      text: { uz: "○→ belgisi odatda ...", ru: "Символ → обычно означает ..." },
      choices: [
        { uz: "OLDINGI", ru: "ПРЕДЫДУЩИЙ" },
        { uz: "KEYINGI", ru: "СЛЕДУЮЩИЙ" },
        { uz: "TO‘XTATISH", ru: "ОСТАНОВИТЬ" },
        { uz: "O‘ZGARTIRISH", ru: "ИЗМЕНИТЬ" }
      ],
      answer: 1
    },
    {
      id: "a3",
      text: { uz: "Yuqoriga qaragan o‘q odatda nimani bildiradi?", ru: "Стрелка вверх обычно означает что?" },
      choices: [
        { uz: "Sichqoncha navigatsiyasi", ru: "Навигация курсора" },
        { uz: "Ko‘tarilish yoki oshish", ru: "Подъем или увеличение" },
        { uz: "O‘chirish", ru: "Удаление" },
        { uz: "Yahlit", ru: "Сбор" }
      ],
      answer: 1
    }
  ];
}
