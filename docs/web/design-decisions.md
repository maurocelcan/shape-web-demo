# Shape Backoffice — Decisiones de Diseño

## Tema oscuro por defecto

El backoffice usa tema oscuro (dark mode) como predeterminado. Es la convención visual de Shape: fondo negro/oscuro con acentos en cyan (#44C8F5) y purple (#9745F5).

## Tailwind CSS v4

Se usa Tailwind v4 con el nuevo sistema de tokens CSS. Los colores de Shape se definen en `globals.css` como variables CSS y se exponen en el theme inline de Tailwind v4.

## Shadcn UI como base

Los componentes de Shadcn proveen la estructura y accesibilidad. Los estilos se sobreescriben con los tokens de Shape.

## Feature-first sobre layer-first

Preferimos `features/members/` con todo lo relacionado a socios, en lugar de `components/`, `hooks/`, `services/` separados y planos. Facilita escalar el proyecto por módulo.

## Route Groups de Next.js

Usamos `(auth)` y `(dashboard)` para separar el layout de autenticación del layout principal sin afectar las URLs.

## Fuentes

- **Bebas Neue**: Se usa para headings grandes, números de métricas y títulos de módulo. Es parte de la identidad visual de Shape.
- **Montserrat**: Cuerpo de texto, tablas, formularios, labels. Alta legibilidad.

## TanStack Query para datos del servidor

Aunque actualmente los datos son mock, toda la capa de datos pasa por hooks de TanStack Query para que cuando se conecte el backend real, sólo se cambie el fetcher.

## Zustand para estado UI

El estado de UI (sidebar abierto, notificaciones, filtros globales) vive en Zustand. Es ligero y no requiere providers anidados.
