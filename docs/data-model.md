# Data Model

## Insight

El tipo central está en `src/types/insights.ts`.

Campos principales:

- `id`, `title`, `description`.
- `severity`: `critical`, `warning`, `opportunity`, `info`, `success`.
- `category`: pagos, socios, clases, rutinas, entrenadores, sedes, cadenas, planes, capacidad, retención, operación, crecimiento o IA.
- `contextType`: dashboard, cadena, sede, socio, entrenador, clase, rutina, plan o pago.
- `entityId`: entidad relacionada cuando corresponde.
- `priority`: número usado para ordenar.
- `roleVisibility`: roles habilitados.
- `scope`: ids de cadenas, sedes, socios o entrenadores afectados.
- `metric`: métrica resumida opcional.
- `action`: CTA navegable o acción preparada.
- `evidence`: datos que dispararon el insight.
- `source`: `rule`, `ai_mock` o `ai`.

`InsightContextInput` acepta `activeTab` para generar recomendaciones compactas específicas de tabs internas.

## InsightsData

`InsightsData` agrupa los datos mock existentes de cadenas, sedes, salones, socios, entrenadores, clases, rutinas, pagos, planes y asignaciones de rutina. El hook `useInsightsData()` arma ese objeto desde stores Zustand.

## Salones y clases

Los salones usan `Room` en `src/types/index.ts`. Un salón pertenece a una sede y puede existir vacío o con asignaciones opcionales:

- `assignedClassIds`: clases vinculadas al salón.
- `assignedCoachIds`: entrenadores sugeridos o responsables del salón.

Las clases usan `GymClass`. Pueden crearse como clase general/borrador sin cadena, sede ni salón, y asignarse después desde un salón. Para soportar ambos flujos:

- `chainId`, `branchId`, `salonId` y `coachId` son opcionales.
- `status` incluye `draft` para clases sin ubicación o programación concreta.
- `salonId` es la relación principal entre clase y salón; `assignedClassIds` se mantiene como soporte visual/operativo en el salón.

## AppNotification

`src/stores/notifications-store.ts` define notificaciones mock con título, descripción, tipo, severidad, `sourceInsightId`, destino navegable y estado leído. Las notificaciones de tipo `insight` se derivan de los insights visibles.
