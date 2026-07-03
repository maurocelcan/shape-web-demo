# Figma Analysis — Shape Design System

## Estado del análisis

**Fecha:** 2026-06-04  
**Archivo Figma:** https://www.figma.com/design/nKR0w6Untb3HEJi8EHlL6e/Shape  
**Resultado:** ✅ Accedido via MCP (OAuth). Metadata extraída. Screenshots bloqueadas (Starter plan rate limit).

## Estructura del archivo

El archivo tiene **una sola página**: `"Desing System"` (typo en el nombre — "Desing" en lugar de "Design").

### Frames top-level

| ID    | Nombre     | Notas                                              |
|-------|------------|----------------------------------------------------|
| 7:17  | Titulos    | Escala tipográfica — headings y body               |
| 7:30  | Colores    | Paleta completa con grupos de color                |
| 17:2  | Components | Biblioteca de íconos (shape-icon, compound paths)  |
| 79:837| Scaffold   | Layout móvil (402px) — app del socio               |

## Colores (confirmados)

### Grupos de la paleta

| Grupo      | Uso                          |
|------------|------------------------------|
| MAIN       | `#44C8F5` — cyan/primario    |
| SECONDARY  | `#9745F5` — purple/secundario|
| WARNING    | Amarillo/naranja              |
| SUCCESS    | Verde                         |
| ERROR      | Rojo                          |
| NEUTRALS   | Escala de grises              |
| BACKGROUND | Fondos oscuros                |

Los tokens implementados en `globals.css` están **alineados con el Figma**. No se requieren cambios.

## Tipografía (confirmada)

### Escala "Titulo 1" (Bebas Neue inferido — display font)

| Variante | Altura |
|----------|--------|
| T1-A     | 72px   |
| T1-B     | 58px   |
| T1-C     | 46px   |
| T1-D     | 38px   |
| T1-E     | 29px   |
| T1-F     | 24px   |

### Escala "Texto" (Montserrat inferido — body font)

| Variante | Altura |
|----------|--------|
| Texto-A  | 22px   |
| Texto-B  | 20px   |
| Texto-C  | 17px   |

## Scaffold / Layout

El scaffold del Figma es **móvil** (402px de ancho). Corresponde a la **app del socio** (React Native / mobile), no al backoffice web.

Navegación móvil identificada: Inicio · Reservas · Entrenamiento · Perfil

**Conclusión:** El backoffice web no tiene pantallas web en este archivo Figma. El design system web debe construirse usando los tokens de color y tipografía del DS compartido, adaptando el layout a escritorio.

## Limitaciones

- Screenshots bloqueadas por rate limit del plan Figma Starter.
- No se pudo acceder a los valores exactos de las fuentes (se infieren como Bebas Neue + Montserrat por la documentación del proyecto).
- El nodo `673:5158` (el que el usuario compartió) no aparece en el metadata de nivel superior — posiblemente es un componente profundamente anidado.
- No hay pantallas web diseñadas en el Figma actual.

## Próximos pasos sugeridos

1. Agregar pantallas web del backoffice al Figma para que el equipo de diseño las cree.
2. O continuar el desarrollo web basándose en los tokens confirmados (colores + tipografía).
3. Conectar el MCP con un plan pago para poder hacer screenshots y `get_design_context`.
