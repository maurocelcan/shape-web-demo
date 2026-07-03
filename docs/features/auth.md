# Feature: Auth Mock

## Descripción

Sistema de autenticación mock funcional para Shape Backoffice Web. No implementa backend real. Permite simular sesiones con distintos roles para desarrollar y probar el backoffice.

## Cuentas disponibles

| Key        | Nombre          | Email                 | Rol         | Acceso                                |
|------------|-----------------|-----------------------|-------------|---------------------------------------|
| `admin`    | Valentina Ríos  | admin@shape.com       | ADMIN       | Gestión completa de sede              |
| `coach`    | Martín Silva    | coach@shape.com       | COACH       | Socios asignados, rutinas y clases    |
| `superAdmin` | Shape Global  | superadmin@shape.com  | SUPER_ADMIN | Acceso total a cadenas y sedes        |

## Arquitectura

### Store (`src/stores/auth-store.ts`)
- Zustand + `persist` middleware (localStorage key: `shape-auth`)
- `_hasHydrated`: flag que evita renders antes de que el store se rehidrate desde localStorage
- `loginAs(key)`: inicia sesión con una cuenta mock por su key
- `logout()`: limpia la sesión y el localStorage
- `canAccessRoute(pathname)`: valida si el usuario actual puede acceder a una ruta según `NAV_ITEMS`

### Datos mock (`src/data/mock-users.ts`)
- `mockUsers`: record con los 3 perfiles
- `mockUsersList`: array para renderizar en la pantalla de login
- `MockUserProfile`: extiende `AuthUser` con `key`, `initials`, `description`

### Protección de rutas (`src/components/auth/auth-guard.tsx`)
- Envuelve el `(dashboard)/layout.tsx`
- Si no hay sesión → redirige a `/login`
- Si la ruta no está permitida para el rol → redirige a `/unauthorized`
- Espera a `_hasHydrated` antes de actuar (evita falsos redirects en SSR)

## Flujo de login

1. Usuario entra a cualquier ruta del dashboard → AuthGuard detecta `user === null` → redirige a `/login`
2. En `/login`, el usuario selecciona una cuenta mock y presiona "Ingresar"
3. `loginAs(key)` guarda el usuario en el store y en localStorage
4. Redirige a `/dashboard`
5. Al refrescar la página, `persist` rehidrata el store desde localStorage → `_hasHydrated = true` → AuthGuard permite acceso

## Flujo de logout

1. Usuario hace click en "Cerrar sesión" (topbar) o "Salir" (sidebar)
2. `logout()` limpia `user` → localStorage queda con `{ user: null }`
3. `router.replace("/login")` redirige

## Protección por rol

La validación de rutas se basa en `NAV_ITEMS` (src/lib/navigation.ts). Cada ítem tiene un array `roles`. Si el usuario intenta acceder a una ruta cuyo `roles` no incluye su rol, es redirigido a `/unauthorized`.

## Migración a auth real (futuro)

1. Reemplazar `loginAs` por una llamada a la API de auth (JWT o OAuth)
2. Reemplazar `user: null` inicial por una validación del token en cookie/header
3. Mantener `_hasHydrated` o adaptar según el mecanismo de sesión elegido
4. El `AuthGuard` puede complementarse con middleware de Next.js para bloqueo server-side
