## Создание нового функционала

1. новая api 
Запрос: api/v2/aggregate_rejects?code=0107665585002196215XgWWXshZgvZR
Ответ: 
{
  "success": true,
  "data": [
    {
      "id": 1,
      "created_at": "2026-11-10T09:38:08.457556",
      "taskid": 1362303,
      "node_id": "a182",
      "level": 0,
      "reason": "UNKNOWNINCONTENT",
      "reason_detail": null,
      "aggregate_code": "010766558500219611261110100000Ads314\u001d2100003\u001d240TESTnr1248",
      "preaggregate_code": null,
      "idempotency_key": "rej:1362303:a182:cd2ee877-201c-4be5-8d6d-c3ba9506cac1:UNKNOWNINCONTENT",
      "items": [
        {
          "position": 0,
          "code": "0107665585002196215XHc%1g-rhbpJ",
          "reason": "UNKNOWNINCONTENT",
          "reason_detail": null,
          "status": 30,
          "parent_id": null,
          "live_status": 30,
          "live_parent_id": null,
          "hint": "review"
        },
        {
          "position": 1,
          "code": null,
          "reason": "NOREAD",
          "reason_detail": null,
          "status": null,
          "parent_id": null,
          "live_status": null,
          "live_parent_id": null,
          "hint": "none"
        },
        {
          "position": 11,
          "code": "0107665585002196215XgWWXshZgvZR",
          "reason": "UNKNOWNINCONTENT",
          "reason_detail": null,
          "status": 30,
          "parent_id": "010766558500219611261110100000Ads314\u001d2100004\u001d240TESTnr1248",
          "live_status": 30,
          "live_parent_id": "010766558500219611261110100000Ads314\u001d2100004\u001d240TESTnr1248",
          "hint": "review"
        },
      ]
    }
  ]
}

Причины=[{name: NOREAD, nameRu:	Позицию не прочитали. Код пустой, подсказка none}
{name: EMPTYCONTENT, nameRu:	Пустое вложение}
{name: BADCONTENT, nameRu:	Брак в содержимом}
{name: INVALIDCONTENT, nameRu:	Некорректные вложения}
{name: BAD_AGGR_CODE, nameRu:	Некорректный код агрегата. Код упаковки в шапке может быть пустым, состав при }этом есть
{name: DBERROR, nameRu:	Не удалось записать агрегат. У позиций своих причин обычно нет}
{name: CULLED, nameRu:	Код был отбракован}
{name: DUPLICATE, nameRu:	Дубликат}
{name: WRONGTASK, nameRu:	Код не этого задания}
{name: WRONGGTIN, nameRu:	GTIN не по заданию}
{name: INCORRECTSTATUS, nameRu:	Некорректный статус}
{name: CONTENTISUSED, nameRu:	Код уже в другом агрегате}
{name: UNKNOWNINCONTENT, nameRu:	В составе неизвестный код}
{name: AGGRTIMEOUT, nameRu:	Таймаут сборки}
{name: WRONGSIZE, nameRu:	Неверный размер}
{name: ASSEMBLYCONTROLMISMATCH, nameRu:	Расхождение контроля сборки}]


2. Добавить отдельную страницу в общий список меню "Обработка брака", где можно будет отсканировать код как через broadcas так и через qrscan, описание через GrayInfo опиши: "Отсканируйте код вложения, чтобы обработать его состав". Это может быть или штучный код или код агрегата
3. После получения ответа ты должен отрисовать 
в шапке: 
- Кнопки "Собрать" (кнопка пока не рабочая) и  "Забыть" (кнопка пока не рабочая)
- Дата создания: created_at
- Задание: taskid
- Уровень: level
- Агрегат: aggregate_code или preaggregate_code
- Причина: nameRu из массива причины (ищём в массиве причины по name которое соответствует reason из объекта data (не из списка), если в массиве причин нет причины, подставляем reason)
- Детали: если есть reason_detail в объекте date, если нет не отображаем строку
- Список: Размер / из (нужно сделать запрос по taskid и получить размерность уровня агргеата / количество )
Список кодов из ответа items сохранить из запроса но не выводить всё в item:
- Код: code
- Причина: nameRu из массива причины (ищём в массиве причины по name которое соответствует reason из объекта items у конкретного кода , если в массиве причин нет причины, подставляем reason)
- Детали: если есть reason_detail в объекте items у конкретного кода, если нет не отображаем строку
- Исторический статус: status
- Текущий статус: live_status
- Исторический агрегат: parent_id
- Текущий агрегат: live_parent_id
- check: true (не отображается в интерфейсе текстом, и меет сжую логику с проверкой агрегата, если код из списка отсканировали он помечается зелёным)

4. Коды из items сделай по аналогии ItemCheckDm но не меняй ItemCheckDm
4.1 код должен отображаться не польностью 0107665585002196215 - эту часть не показываем показываем тольк ото, что идёт после (...XgWWXshZgvZR, ...XHc%1g-rhbpJ)
4.2 далее в строке item [live_status] и i (с правой стороны)
4.3 при нажатие на i, появляется модальное окно на весь экран где появляется информация по текущему коду:
- Код: code полностью!
- Причина: nameRu из массива причины (ищём в массиве причины по name которое соответствует reason из объекта items у конкретного кода , если в массиве причин нет причины, подставляем reason)
- Детали: если есть reason_detail в объекте items у конкретного кода, если нет не отображаем строку
- Исторический статус: status
- Текущий статус: live_status
- Исторический агрегат: parent_id
- Текущий агрегат: live_parent_id
- Кнопка "закрыть" моя стилизованная