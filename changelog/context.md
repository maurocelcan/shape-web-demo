# Changelog — Context

## 2026-06-05

### Auth mock funcional por roles

- Reescrito `auth-store` con Zustand persist (localStorage), `loginAs`, `logout`, `canAccessRoute`, `_hasHydrated`.
- Actualizado `mock-users` con perfiles completos (initials, description, emails correctos por rol).
- Creado `AuthGuard` client component — protege todas las rutas del dashboard.
- Login page reemplazada: selector visual de cuentas mock por rol (sin formulario de email/contraseña).
- Creada página `/unauthorized` (403) para accesos no permitidos por rol.
- Sidebar y Topbar: logout cableado a `logout()` + redirect a `/login`.
- Analytics abierto a COACH (antes solo ADMIN/SUPER_ADMIN) según documentación de roles.
- Documentación: `docs/features/auth.md` creada, `docs/web/navigation.md` actualizada.

---

## 2026-06-04

### Inicialización Fundacional

- Creado proyecto Next.js 16 con App Router, TypeScript, Tailwind CSS v4.
- Instaladas todas las dependencias del stack (TanStack Query, Zustand, React Hook Form, Zod, Axios, Recharts, date-fns, Shadcn UI).
- Creada arquitectura feature-first.
- Creado Design System inicial con tokens de Shape.
- Creado sistema de roles mock (COACH, ADMIN, SUPER_ADMIN).
- Creado layout principal (Sidebar + Topbar).
- Creada navegación completa.
- Creados datos mock centralizados.
- Creadas páginas placeholder para todos los módulos.
- Creada documentación inicial.

### Limitaciones detectadas

- Figma no accesible al momento de la inicialización (plugin Desktop Bridge no conectado).
- Sin backend real — todo es mock.
- Sin autenticación real — usuario mockeado en store.
