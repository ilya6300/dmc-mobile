# Техническая спецификация

## Текущая задача

- **ID:** TASK-001
- **Название:** DiagnosticNet_v2 — последовательная сетевая диагностика
- **Исполнитель:** React Native Developer

---

## Обзор решения

Один новый компонент `DiagnosticNet_v2.jsx` с локальным state (без изменений `state_diagostik`). Управление фазами через `diagnosticPhase` и `useRef` для отмены (`stopRequested`, `runId`). ICMP через `useICMP`; HTTP-порты через `apiRequest` с `Promise.all`.

---

## Изменяемые файлы и компоненты

| Файл / компонент | Действие | Комментарий |
|---|---|---|
| `components/device/DiagnosticNet_v2.jsx` | создать | Единственный файл в scope |
| Все остальные | не трогать | Включая `DiagnosticNet.jsx`, `App.jsx` |

---

## Последовательность реализации

1. Константы, хелперы цветов, `createPortDefinitions()`.
2. State: `diagnosticPhase`, `ports`, `listPing`, `packetSize`, `startedAt`, `reportOpen`, debounce.
3. `runDiagnostic()` — фаза портов → `delay(1000)` → `icmpStart()`.
4. `stopDiagnostic()` — флаг отмены, `icmpStop()`, фаза `stopped`.
5. `useEffect` на `result` — append ICMP, завершение → `done`.
6. UI: шапка, порты, размер пакета, статус фазы, кнопки, ICMP-список.
7. `ModalUI_v1` + `DiagnosticReport` (inline JSX) со сводкой.

---

## Архитектурные решения

- **Локальный state** вместо `state_diagostik` — изоляция v2, нулевой diff в существующих store.
- **`runId` + `stopRequested`** — безопасная отмена async-цепочки без AbortController для axios (как в v1).
- **`PingStatus.ECHO`** из `ping-react-native` вместо magic number `2`.
- **Кнопка «Отчёт»** — текстовая (в проекте нет vector-icons); `accessibilityLabel="Отчёт"`.

---

## Риски

| Риск | Вероятность | Митигация |
|---|---|---|
| HTTP и ICMP всё ещё пересекаются с фоновыми запросами приложения | Средняя | Последовательность фаз; пауза 1 с |
| `useICMP` не сбрасывает `result` между запусками | Низкая | Очистка `listPing` при старте; фильтр по фазе в effect |
| Длинный файл | Средняя | Хелперы в том же файле, без лишних абстракций |

---

## Документация

- @docs `.cursor/planner/PLAN.md`
- @docs `components/device/DiagnosticNet.jsx`
- @docs `node_modules/ping-react-native/lib/module/PingStatus.js`

---

## История

- 2026-08-13 — подготовлено Orchestrator (Architect inline) по `PLAN.md`
