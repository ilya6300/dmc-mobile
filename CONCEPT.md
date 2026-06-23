1. в @state_task.jsx есть метод createStructureCounts где res получит с сервера
{
  "success": true,
  "data": {
    "page": 1,
    "next_page": 2,
    "previous_page": 0,
    "size": 100,
    "total_records": 1,
    "response": [
      {
        "product": {
          "gtin": "07665585002196",
          "name": "МАСТ Минеральная водица",
          "short_name": "/Описание 0/\n|Описание 1|\n\\Описание 2\\\n'Описание 3 с \"\" кавычками '\n-Описание 4-\nОписание 5\nОписание 6\nОписание 7\nОписание 8\nОписание 9\n\nОписание 11\nОписание 12\nОписание 13\nОписание 14\nОписание 15\nОписание 16\nОписание 17\nОписание 18\nОписание 19\nОписание 20\nОписание 21\nОписание 22\nОписание 23\nОписание 24\nОписание 25\nОписание 26\nОписание 27\nОписание 28\nОписание 29\nОписание 30\nОписание 31\nОписание 32\nОписание 33\nОписание 34\nОписание 35\nОписание 36\nОписание 37\nОписание 38\nОписание 39\nОписание 40\nОписание 41\nОписание 42\nОписание 43\nОписание 44\nОписание 45\nОписание 46\nОписание 47\nОписание 48\n*+=-_Описание 49|_|-=+*",
          "assortment_number": "987654321",
          "pg": 13,
          "pg_ez": "water",
          "pg_name": "water",
          "pg_name_ez": "WATER",
          "use_vsd": false,
          "tnved": "2201101100",
          "lifetime": 2,
          "lifetime_unit": "YEARS",
          "documentation": [],
          "additional_text": "Здесь доп. текст для печати из карточки товара",
          "use_data_export": false,
          "beer_volume_ml": 1000,
          "contract_commissioning": false,
          "owner_inn": "",
          "producer_inn": null,
          "aggregates": [],
          "template": {
            "id": null,
            "name": null,
            "template": null
          },
          "plain_template": {
            "id": 18035,
            "name": "kos_2",
            "template": "labeleditor_449"
          },
          "crpt_inn": "7604355810",
          "autoorder_amount": 15000,
          "crpt_template_idx": 0,
          "archived": false,
          "mrp": 0,
          "barcode": "7665585002196",
          "auto_apply": false,
          "auto_introduce": false,
          "skip_serialization": false,
          "is_imported": false,
          "type": "UNIT",
          "set_content": [],
          "factory_number_id": null,
          "measure_unit": "U",
          "package_weight": 0
        },
        "line": {
          "id": -2,
          "name": "Ручное нанесение",
          "slaveid": null,
          "is_manual": true,
          "camera_id": null,
          "printer_id": null,
          "template_id": null,
          "plain_template_id": null,
          "scale_id": null,
          "is_scaled": false,
          "output": 0,
          "controller_id": null,
          "one_s_line_code": "",
          "group_scan": "",
          "line_type": "DEFAULT",
          "external_line": false,
          "options": {
            "must_scan_before_start": false,
            "cam_disable": false,
            "cam_hide": false,
            "ask_befor_task": false,
            "control_task_date": false,
            "reserve_disabled": false,
            "validate_ean": false,
            "can_add_task": false
          }
        },
        "amount": 600,
        "taskid": 1351791,
        "origin_taskid": null,
        "mandate": "2026-06-22",
        "taskdate": "2026-06-22",
        "stock_number": "",
        "boiler_number": "",
        "status": 3,
        "personal": false,
        "shift_number": 0,
        "use_printed_dm": false,
        "expiration_date": "2028-06-21",
        "count": {
          "printed": 0,
          "verified": 44,
          "verified_in_measure_units": 0,
          "applied": 0,
          "introduced": 0,
          "reserved": 600,
          "defects": 2,
          "exported": 0,
          "amount": 0,
          "scanner_verified": 0,
          "scanner_defects": 0,
          "min_emission_date": "2026-06-19T14:10:24"
        },
        "dimensions": {
          "0": {
            "id": 1192887,
            "size": 6,
            "name": "Упаковка (6шт)",
            "gtin": null,
            "template": {
              "id": null,
              "name": "",
              "template": ""
            },
            "rows": 1,
            "width_mm": 0,
            "package_weight": 0
          },
          "1": {
            "id": 1169809,
            "size": 2,
            "name": "Мини упаковка",
            "gtin": null,
            "template": {
              "id": null,
              "name": "",
              "template": ""
            },
            "rows": 1,
            "width_mm": 100000,
            "package_weight": 0
          }
        },
        "aggregates": {
          "0": {
            "printed": 9,
            "verified": 8,
            "verified_in_measure_units": 0,
            "applied": 0,
            "introduced": 0,
            "reserved": 0,
            "defects": 1,
            "exported": 0,
            "amount": 0,
            "scanner_verified": 0,
            "scanner_defects": 0,
            "min_emission_date": null
          },
          "1": {
            "printed": 4,
            "verified": 4,
            "verified_in_measure_units": 0,
            "applied": 0,
            "introduced": 0,
            "reserved": 0,
            "defects": 0,
            "exported": 0,
            "amount": 0,
            "scanner_verified": 0,
            "scanner_defects": 0,
            "min_emission_date": null
          }
        },
        "codes": {
          "unit": {},
          "aggregates": {}
        },
        "crpt_error": false,
        "msg": null,
        "vsd": "",
        "include_printed_dm": false,
        "error_state": false,
        "dt_number": null,
        "dt_date": null,
        "payment_on_emission": false,
        "last_updated": "2026-06-22T13:20:40.554424",
        "marking_system": "CZ",
        "send_codes_up_to_number": 0,
        "parent_task_id": null,
        "ignore_mandate_switch": false,
        "rd_to_use": 0,
        "mandate_from_scandate": false,
        "print_plain_template": false,
        "extra_data": "",
        "task_type": "DEFAULT",
        "crpt_mod": "370101001"
      }
    ]
  }
}

после чего в counts_task нужно добавить список из res.count и res.aggregates записать {
    task: res.taskid,
    type: [] состоит из объекта где ключи:
    - name: если это res.count имя "КМ", если из res.aggregates, то имя соответствующего уровня из res.demensions
    - count: принимает count
}  
    
