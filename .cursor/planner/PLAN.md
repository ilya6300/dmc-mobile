У нас есть api task_count_data/{taskid}, которая показывает счётчики штучных кодов по заданию. 
Ответ приходит в виде: {
  "success": true,
  "data": {
    "printed": 18,
    "verified": 13,
    "verified_in_measure_units": 26000,
    "applied": 3,
    "introduced": 0,
    "reserved": 18,
    "min_emission_date": "2026-09-14T10:29:23.620734",
    "scanner_verified": 0,
    "defects": 0,
    "exported": 0,
    "scanner_defects": 0,
    "printed_for_apply": 15,
    "taskid": 1359062
  }
}
где verified_in_measure_units общее количество в граммах веса в задание. То есть, у нас верифицированно 13 штук, каждый имеет вес 2000 грамм, verified_in_measure_units = 26000 

Когда мы в @DefectComponent.jsx используем defectedDM, нужно смотреть через dmInfo его вес или если мы храним ранее весь получаемый код, можем вес вытащить оттуда. И должны заминусовать вес обракуемого кода из verified_in_measure_units и сделать post task_count_data только с изменением verified_in_measure_units