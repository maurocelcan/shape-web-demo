# Shape Backoffice — Componentes

## UI Primitivos (`src/components/ui/`)

| Componente | Descripción |
|---|---|
| `SectionHero` | Header de sección con gradiente, eyebrow, título, stats y CTA |
| `DataTable<T>` | Tabla genérica tipada con columnas render functions |
| `FilterTabs` | Tabs horizontales de filtro |
| `SearchInput` | Input de búsqueda con clear button |
| `Pagination` | Paginación numérica |
| `Button` / `CreateButton` | Botón primario (purple), variantes |
| `DotBadge` | Badge de estado con dot de color |
| `Badge` | Badge genérica con variantes |
| `Avatar` | Avatar con iniciales o imagen |
| `Modal` | Modal con backdrop y animación |
| `FormField` / `Input` / `Select` / `Textarea` | Campos de formulario |
| `ActionIconButton` / `RowActions` | Iconos de acción en filas de tabla |
| `MetricCard` | Card de KPI con trend |
| `EmptyState` | Estado vacío |
| `LoadingState` | Estado de carga |

## Layout (`src/components/layout/`)

| Componente | Descripción |
|---|---|
| `Sidebar` | 172px, dark, nav con active state purple |
| `Topbar` | 56px, minimalista, ProfileDropdown funcional |
| `PageHeader` | Header simple para páginas sin SectionHero |

## Features (`src/features/`)

| Feature | Componentes |
|---|---|
| `dashboard` | KpiStrip, MembersBarChart, TopChains, QuickActions, ActivityFeed, DashboardChart |
| `chains` | CreateChainModal |
| `branches` | CreateBranchModal |
