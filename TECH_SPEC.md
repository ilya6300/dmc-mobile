# ТЕХНИЧЕСКОЕ ЗАДАНИЕ: Пагинация для print_templates

## Контекст

Метод `apiRequest.getPrintTemplatesList()` запрашивает список шаблонов печати. Сейчас сервер возвращает максимум 200 записей за один запрос (`print_templates/?size=200`), но общий список содержит 338 записей. Необходимо реализовать пагинацию для получения полного списка.

## Изменяемые файлы

### 1. `@components/service/api/api.request.jsx`

**Текущий метод `getPrintTemplatesList` (строки 92-100):**

```js
getPrintTemplatesList = async () => {
  try {
    const res = await req(`print_templates/?size=200`);
    console.log('!getPrintTemplatesList', res);
    return res.data.data.response;
  } catch (e) {
    console.error(e);
  }
};
```

**Новая реализация:**

- Запросить первую страницу: `print_templates/?size=200&number=0`
- Извлечь `total_records` из `res.data.data.total_records` (или аналогичное поле)
- В цикле запрашивать следующие страницы с параметром `number=200, 400, ...` пока `collected < total_records`
- Агрегировать все страницы в один массив `response[]`
- Вернуть объединённый массив
- Убрать `console.log('!getPrintTemplatesList', res)` (временный лог)
- Оставить только `console.error(e)` при ошибке

**DTO ответа сервера (предполагаемое):**

```json
{
  "data": {
    "total_records": 338,
    "response": [
      { "id": 1, "name": "...", "template": "..." },
      ...
    ]
  }
}
```

**Псевдокод новой реализации:**

```
async getPrintTemplatesList() {
  try {
    const size = 50;
    let number = 0;
    let allTemplates = [];
    let totalRecords = null;

    do {
      const res = await req(`print_templates/?size=${size}&number=${number}`);

      if (totalRecords === null) {
        totalRecords = res.data.data.total_records; // или res.data.data.count
      }

      const pageData = res.data.data.response || [];
      allTemplates = [...allTemplates, ...pageData];
      number += size;
    } while (totalRecords === null || allTemplates.length < totalRecords);

    return allTemplates;
  } catch (e) {
    console.error('getPrintTemplatesList error', e);
  }
}
```

### 2. `@components/service/state/state_template.jsx`

**Без изменений.** Метод `getListTemplates()` (строки 22-44) получает массив шаблонов от `apiRequest.getPrintTemplatesList()` и заполняет observable-поля. После изменения API-метода интерфейс останется тем же — массив шаблонов.

### 3. `@components/printing/ListTemplates.jsx`

**Без изменений.** Компонент получает массив шаблонов через `apiRequest.getPrintTemplatesList()` (строка 79) и отображает их. После изменения API-метода интерфейс останется тем же — массив шаблонов.

## Зависимости между задачами

- Задача 1 → Задача 2 → Задача 3 (последовательные, но Задачи 2 и 3 не требуют изменений кода)

## Риски

- Поле `total_records` может иметь другое имя (`count`, `total`, `length`). Необходимо проверить реальный ответ сервера.
- Если сервер не поддерживает пагинацию через параметр `number`, потребуется уточнение формата API.
