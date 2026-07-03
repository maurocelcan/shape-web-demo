# Features

## Recomendaciones e insights

Shape Backoffice incluye una capa frontend/mock de recomendaciones accionables por rol, contexto y pestaña activa.

### Ubicaciones

- Dashboard: sección "Para revisar" integrada después de KPIs.
- Overviews de detalle: cadena, sede, socio, entrenador, clase, rutina, plan de membresía y pago.
- Tabs internas de cadena, sede, socio y entrenador: avisos compactos con `InlineInsights`.
- Campana de notificaciones: muestra recomendaciones visibles como notificaciones accionables.

### Reglas iniciales

- Pagos vencidos: visible para super admin, admin de cadena, admin de sede y finanzas.
- Socios sin rutina activa: visible para roles operativos.
- Clases llenas o con ocupación alta: visible para roles operativos y coaches dentro de su scope.
- Sedes con ocupación mayor a 85%.
- Salones saturados, al máximo o con baja actividad.
- Rutinas sin asignaciones activas para roles con `routines:assign`.
- Entrenadores sin clases programadas o con carga alta.
- Planes con pagos vencidos y plan con mayor adopción.

### Estado local

Los insights pueden descartarse o marcarse como revisados mediante `src/stores/insights-store.ts`. Las notificaciones relacionadas usan `src/stores/notifications-store.ts`. Ambos estados son mock en memoria.

## Inicio / Dashboard por rol

El dashboard es contextual por rol y scope. Toda métrica visible se calcula con los filtros de scope existentes antes de renderizarse.

### Variantes

- Super Admin: datos globales, acciones globales y Top Cadenas.
- Admin de Cadena: KPIs de cadena, Top Sedes y acciones de gestión de cadena.
- Admin de Sede: KPIs de sede, próximas clases y acciones operativas.
- Coach: alumnos, rutinas y clases propias; sin pagos ni membresías.
- Finanzas: cobranzas, pagos, planes y deuda; sin acciones operativas de clases/rutinas.

### Bloques

- Hero contextual.
- KPIs filtrados por scope.
- Recomendaciones filtradas.
- Gráfico principal por rol con tabs 2026, 2025 y Trimestral.
- Acciones rápidas por permisos.
- Ranking/bloque secundario por rol.
- Actividad reciente contextual.

## Gestión de salones

Los salones pueden funcionar como contenedores operativos para clases y entrenadores.

- Crear salón vacío.
- Crear salón con clases asignadas.
- Crear salón con entrenadores opcionales.
- Asignar o quitar clases después desde el detalle del salón.
- Asignar o quitar entrenadores después desde el detalle del salón.
- Crear clases generales como borrador y ubicarlas más adelante.
- Crear clases ya ubicadas en cadena, sede y salón.
