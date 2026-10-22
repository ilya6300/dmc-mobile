## Новый  функционал 

1. Необходимо создать новый функционал "Поиск агрегата" который в меню будет в списке collectionMenuAggregation. Добавить все условия для routing, меню и ренедере
2. При переходе на компонент, через GrayInfo текст "Для поиска агрегата отсканируйте код вложения".
3. Отсканировать код можно как DM (штучный), так и код агрегата.
Ответы с сервера:
Агрегат:
{
  "success": true,
  "data": {
    "unit_id": "010896137521274521dk40eF!",
    "serial": "dGVz",
    "level": 0,
    "parent_id": null,
    "emission_date": "2026-10-20T13:22:53.071269",
    "datetime": "2026-10-20T13:22:53.069849",
    "taskid": 1362159,
    "status": 30,
    "crpt_state": 10,
    "aggr_gtin": "08961375212745",
    "emission_document": "18a7e31c-3881-4874-b042-d2b9ab0ae99a",
    "volume": 0,
    "weight": 0,
    "aggregated": false,
    "mrp": "170000",
    "dm_91": "",
    "dm_92": "",
    "dm_93": "93dGVz",
    "processing_in_document": null,
    "crpt_template_idx": 0,
    "payment_on_emission": false,
    "number_in_task": 1,
    "place_in_warehouse": null,
    "marking_system": "CZ",
    "insert_date": "2026-10-20",
    "content_count": 2,
    "unit_count": 2,
    "max_size": 10,
    "one_c_export_status": "not_exported",
    "sent_to_wms": false,
    "in_use_external": false,
    "closed_incomplete": true,
    "is_complete": false
  }
}
Штучная
{
  "success": true,
  "data": {
    "status": 30,
    "gtin": "08961375212547",
    "scandate": "2026-10-20T11:22:30.766000",
    "emission_date": "2026-10-20T13:20:42.787041",
    "emission_document": "1f74a2f6-50f0-4766-981d-7cdb79662651",
    "insert_by": "",
    "crpt_state": 10,
    "taskid": 1362159,
    "dm_tail": "dGVz",
    "verification_device": null,
    "aggregate": "010896137521274521dk40eF!",
    "volume": 0,
    "weight": 0,
    "dm_91": "",
    "dm_92": "",
    "dm_93": "",
    "dm_8005": "AC0o",
    "processing_in_document": null,
    "crpt_template_idx": 0,
    "payment_on_emission": false,
    "marking_system": "CZ",
    "number_in_task": 33,
    "code_grade": null,
    "insert_date": "2026-10-20",
    "dm": "08961375212547OFOQ3YW"
  }
}
При сканирование кода мы должны запомнить: taskid, сам отсканированный код - code, aggregate или parent_id в зависимости от кода агрегат или штучный
4. Если aggregate или parunt_id null или '', выводим сообщение "Код не в агрегате"
5. Если агрегат или paren_id есть, делаем запрос по aggregate unit_id, далее по parent_id делаем запрос и собираем информацию по кодам, пока  parent_id не будет null или ''. Сохраняем в список taskid, number_in_task, unit_id, status каждого кода
6. после получения агрегата по api выводим информацию по каждому коду:  taskid (Задание), number_in_task (№ агрегата), unit_id (код), status (статус) необходимо сопоставить и выдать человекочитаемый статус из status_dm @state_status.jsx
7. Далее мы можем отсканировать один код ещё раз, если мы отсканировали код которого нет в списке который мы собирали в 5 пункте, выдаём ошибку "Отсканирован не верный код"
8. Когда сканируем нужный код его код в списке помечается зелёным цветом из переменной taskGreen
9. Далее при клике по подтверждённому коду мы должны открыть "Быстрое изменение агрегата" и с кодом по которому кликнули
10. Если мы кликам по неподтверждённому коду, выдаём ошибку "Сперва отсканируйте код для подтверждения"
11. В интерфейсе Поиск агрегата необходимо отобразить кнопку "Очистить" для полного сброса цепочки и запрос на отсканировать код 3 пункт
12. Разработать дизайн для нового компонента, придерживаться стиля приложения не добавлять новые компоненты без необходимости, использовать существующие стили если этого будет достаточно

