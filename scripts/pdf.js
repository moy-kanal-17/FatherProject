// scripts/pdf.js
import { t } from './i18n.js';

export async function generatePdfReport(user, qList, answersMap, stats, lang) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  const margin = 40;
  const lineHeight = 16;
  let y = margin;

  // Header
  doc.setFontSize(18);
  doc.text(t(lang, 'appTitle'), margin, y);
  y += 24;

  doc.setFontSize(11);
  doc.text(`${t(lang, 'firstName')}: ${user.firstName}`, margin, y); y += lineHeight;
  doc.text(`${t(lang, 'lastName')}: ${user.lastName}`, margin, y); y += lineHeight;
  doc.text(`${t(lang, 'job')}: ${user.job}`, margin, y); y += lineHeight;
  doc.text(`${t(lang, 'dateLabel')}: ${new Date().toLocaleString(lang)}`, margin, y); y += 22;

  doc.setFontSize(12);
  doc.text(`${t(lang, 'scoreLabel')}: ${stats.correctCount} / ${qList.length}`, margin, y); y += lineHeight;
  doc.text(`${t(lang, 'percentageLabel')}: ${stats.percentage.toFixed(2)}%`, margin, y); y += lineHeight;
  doc.text(`${t(lang, stats.passed ? 'passed' : 'failed')}`, margin, y); y += 18;

  // Table rows
  const rows = qList.map((q, idx) => {
    const userIdx = answersMap[q.id] ?? -1;
    const userText = userIdx >= 0 ? q.choices[userIdx][lang] : '-';
    const correctText = q.choices[q.answer][lang];
    const isOk = userIdx === q.answer;
    return [
      String(idx + 1),
      q.text[lang],
      userText,
      correctText,
      isOk ? (lang === 'uz' ? 'To‘g‘ri' : 'Правильно') : (lang === 'uz' ? 'Notog‘ri' : 'Неправильно')
    ];
  });

  doc.autoTable({
    startY: y,
    head: [[ '#', (lang === 'uz' ? 'Savol' : 'Вопрос'), (lang === 'uz' ? 'Sizning javob' : 'Ваш ответ'), (lang === 'uz' ? 'To‘g‘ri javob' : 'Правильный ответ'), (lang === 'uz' ? 'Holat' : 'Результат') ]],
    body: rows,
    styles: { fontSize: 10, cellPadding: 6 },
    headStyles: { fillColor: [15, 98, 254], textColor: 255 },
    theme: 'striped',
    didDrawPage: (data) => {
      const page = doc.getNumberOfPages();
      doc.setFontSize(9);
      doc.text(`Page ${page}`, doc.internal.pageSize.width - margin - 40, doc.internal.pageSize.height - 30);
    }
  });

  const fileName = `${user.lastName || user.firstName}_quiz_${lang}.pdf`;
  doc.save(fileName);
}
