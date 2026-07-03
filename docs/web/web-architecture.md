# Shape Backoffice — Arquitectura Web

## Estructura de carpetas

```
src/
├── app/                        # Next.js App Router
│   ├── (auth)/                 # Grupo: rutas de autenticación
│   │   └── login/
│   └── (dashboard)/            # Grupo: shell principal del backoffice
│       ├── layout.tsx          # Shell: Sidebar + Topbar + Content
│       ├── dashboard/
│       ├── members/
│       ├── coaches/
│       ├── routines/
│       ├── classes/
│       ├── payments/
│       ├── branches/
│       ├── chains/
│       ├── analytics/
│       └── settings/
│
├── features/                   # Lógica por módulo (feature-first)
│   ├── dashboard/
│   ├── members/
│   ├── coaches/
│   ├── routines/
│   ├── classes/
│   ├── payments/
│   ├── branches/
│   ├── chains/
│   ├── analytics/
│   └── settings/
│
├── components/                 # Componentes compartidos
│   ├── ui/                     # Primitivos Shadcn + custom
│   ├── layout/                 # Sidebar, Topbar, PageHeader
│   ├── tables/                 # DataTable, columnas reutilizables
│   ├── charts/                 # Wrappers de Recharts
│   └── forms/                  # Campos y formularios compartidos
│
├── services/                   # Capa de llamadas a API (Axios)
├── stores/                     # Estado global (Zustand)
├── theme/                      # Tokens de diseño
├── types/                      # Tipos TypeScript globales
├── data/                       # Mock data centralizado
├── lib/                        # Utils, helpers
└── hooks/                      # Hooks globales reutilizables
```

## Convenciones

- **Feature-first**: cada módulo tiene su propia carpeta en `features/` con components, hooks, types y services propios.
- **Barrel exports**: cada carpeta expone un `index.ts`.
- **Tipos centralizados**: los tipos de dominio van en `src/types/`.
- **Mock data**: todo en `src/data/`, nunca inline en componentes.
- **Servicios**: un archivo por entidad en `src/services/`.
- **Stores**: un archivo por dominio en `src/stores/`.

## Route Groups

- `(auth)` — sin layout de shell, fondo oscuro completo.
- `(dashboard)` — con layout de shell (Sidebar + Topbar).

## Estado global

- **Zustand** para estado UI (sidebar abierto/cerrado, tema, notificaciones).
- **TanStack Query** para estado del servidor (caché de datos, refetch, mutations).
