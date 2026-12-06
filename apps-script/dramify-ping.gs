// Dramify · мгновенное обновление сайта при правке таблицы
//
// Как поставить (в каждой Google-таблице, на которую в сайте есть ссылка:
// ОП, ТО, трекер, касса, ОС — один раз на файл, все листы файла охватываются):
//   1. В таблице: Расширения → Apps Script.
//   2. Если там уже есть скрипты (например, отправка продаж с сайта) — НЕ трогать их:
//      слева «Файлы» → «+» → «Скрипт», назвать, например, «Обновление»,
//      и вставить этот файл целиком в новый файл. Если скриптов нет — вставить
//      вместо пустой функции myFunction. Сохранить (💾).
//   3. Сверху выбрать функцию «setupDramify» и нажать «Выполнить».
//   4. Google попросит доступ: выбрать свой аккаунт → «Дополнительно» →
//      «Перейти к проекту» → «Разрешить».
// Готово: после любой правки сайт обновит цифры в течение ~10–20 секунд.
// Ключ ниже — публичный (тот же, что в самом сайте): им можно только поставить
// метку «таблица изменилась», ни прочитать, ни изменить данные через него нельзя.

const DRAMIFY_PING = 'https://wujcylwtjwbnpqjupslp.supabase.co/rest/v1/rpc/dramify_sheet_ping';
const DRAMIFY_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind1amN5bHd0andibnBxanVwc2xwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1MDkyMDAsImV4cCI6MjA5OTA4NTIwMH0.uq8FPREpqeXxZH8oAuDZNeLaP9ZstoFh_KaW-3StTII';

function dramifyPing() {
  const cache = CacheService.getScriptCache();
  if (cache.get('dramify-ping')) return;      // серия правок — один сигнал раз в 3 секунды
  cache.put('dramify-ping', '1', 3);
  UrlFetchApp.fetch(DRAMIFY_PING, {
    method: 'post',
    contentType: 'application/json',
    payload: '{}',
    headers: { apikey: DRAMIFY_KEY, Authorization: 'Bearer ' + DRAMIFY_KEY },
    muteHttpExceptions: true,
  });
}

function setupDramify() {
  const ss = SpreadsheetApp.getActive();
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'dramifyPing')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('dramifyPing').forSpreadsheet(ss).onEdit().create();     // правки ячеек
  ScriptApp.newTrigger('dramifyPing').forSpreadsheet(ss).onChange().create();   // новые строки, вставка, удаление
  dramifyPing();
}
