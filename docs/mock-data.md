# Mock Data

Los insights operativos no agregan datasets grandes nuevos. Usan los stores y datos mock existentes:

- `mock-chains`
- `mock-branches`
- `mock-members`
- `mock-coaches`
- `mock-classes`
- `mock-rooms`
- `mock-routines`
- `mock-routine-assignments`
- `mock-payments`
- `mock-membership-plans`

La capa `src/lib/insights/use-insights-data.ts` centraliza la lectura de stores para construir `InsightsData`.

Los insights de salones usan `mock-rooms` y `mock-classes`. Si una clase no tiene `salonId`, el motor estima relación por tipo/enfoque del salón para mantener datos útiles sin backend.

## Salones

`src/data/mock-rooms.ts` incluye salones con asignaciones opcionales de clases y entrenadores:

- `assignedClassIds` conecta clases existentes al salón.
- `assignedCoachIds` muestra entrenadores responsables o frecuentes del salón.

`src/data/mock-classes.ts` agrega `chainId` y `salonId` cuando corresponde. Las clases sin `salonId` siguen siendo válidas y pueden asignarse desde el detalle de un salón.

La IA queda preparada con `generateAiInsightSummary()` en modo `ai_mock`, sin dependencia externa.

## Dashboard

`src/data/mock-dashboard.ts` contiene pesos y etiquetas para series 2026, 2025 y Trimestral. Las series finales se escalan desde datos reales del scope actual, evitando números globales irreales para usuarios limitados.
