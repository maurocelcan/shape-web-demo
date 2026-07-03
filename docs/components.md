# Components

## Insights

Componentes agregados en `src/components/insights/`:

- `InsightsSection`: sección completa con título, subtítulo, layout, empty state, drawer y acciones.
- `InsightsGrid`: grilla responsive de cards.
- `InsightCard`: card principal con icono, categoría, título, descripción, métrica integrada, CTA y dismiss.
- `InlineInsights`: avisos compactos para tabs internas, con máximo 1-3 recomendaciones.
- `InsightDetailDrawer`: drawer con explicación, datos relevantes, recomendación, contexto y acción.
- `NotificationsDropdown`: campana con badge, lista de notificaciones derivadas de insights y acciones de lectura.

Layouts soportados:

- `grid`: 1 columna mobile, 2 tablet, 3 desktop.
- `compact`: 1 mobile, 2 tablet, 4 desktop.
- `list`: 1 columna.

Los componentes reutilizan `Button` y `Drawer` del design system existente.

## Dashboard

Componentes ajustados en `src/features/dashboard/`:

- `MembersBarChart`: gráfico genérico por rol con tabs 2026, 2025 y Trimestral.
- `QuickActions`: acciones rápidas filtradas por permiso y conectadas a wizards/modales reales.
- `ActivityFeed`: feed contextual con links.
- `TopChains`: panel contextual reutilizado para Top Cadenas, Top Sedes, clases, alumnos o pagos prioritarios.

## Salones y clases

Componentes ajustados:

- `CreateSalonWizard`: suma asignación opcional de clases y entrenadores.
- `CreateClassWizard`: permite crear clases generales o ubicarlas en cadena, sede y salón.
- Detalle de sede / pestaña Salones: cards operativas con capacidad, clases, entrenadores, uso y acceso a gestión.
- `ClassPreviewDrawer`: muestra salón por nombre real y soporta clases borrador sin programación.
