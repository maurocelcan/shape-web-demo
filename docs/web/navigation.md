# Shape Backoffice — Navegación

## Estructura de navegación

### Módulos principales (sidebar)

| Ícono       | Label         | Ruta              | Roles                        |
|-------------|---------------|-------------------|------------------------------|
| LayoutDashboard | Dashboard | /dashboard        | COACH, ADMIN, SUPER_ADMIN    |
| Users       | Socios        | /members          | COACH, ADMIN, SUPER_ADMIN    |
| Dumbbell    | Entrenadores  | /coaches          | ADMIN, SUPER_ADMIN           |
| ClipboardList | Rutinas     | /routines         | COACH, ADMIN, SUPER_ADMIN    |
| Calendar    | Clases        | /classes          | COACH, ADMIN, SUPER_ADMIN    |
| CreditCard  | Pagos         | /payments         | ADMIN, SUPER_ADMIN           |
| MapPin      | Sedes         | /branches         | ADMIN, SUPER_ADMIN           |
| Building2   | Cadenas       | /chains           | SUPER_ADMIN                  |
| BarChart2   | Análisis      | /analytics        | COACH, ADMIN, SUPER_ADMIN    |
| Settings    | Configuración | /settings         | COACH, ADMIN, SUPER_ADMIN    |

## Sidebar

- Colapsa a solo íconos en pantallas medianas.
- Logo Shape en la parte superior.
- Avatar + nombre de usuario en la parte inferior.
- Usa el plano `--bg-shell` compartido con el topbar para mantener armonía con las superficies neutras.
- Active state con acento secundario púrpura y contraste alto en texto e ícono.

## Topbar

- Breadcrumbs dinámicos según la ruta.
- Búsqueda global (placeholder para implementación futura).
- Ícono de notificaciones con badge.
- Menú de usuario (perfil, cambiar sede, cerrar sesión).
