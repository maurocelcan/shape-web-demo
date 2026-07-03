# Flows

## Generación de insights

1. La pantalla obtiene el usuario actual desde `useAuthStore`.
2. `useInsightsData()` reúne los datos mock desde stores Zustand.
3. Dashboard llama `generateInsightsForUser(user, data)`.
4. Detalles llaman `generateInsightsForContext({ currentUser, contextType, entityId, data })`.
5. Tabs internas llaman la misma función con `activeTab` para filtrar recomendaciones contextuales.
6. El motor aplica filtros de scope existentes antes de ejecutar reglas.
7. Los insights se filtran por rol, se deduplican, se ordenan por severidad/prioridad y se limitan en UI.

## Interacción

- CTA con `href`: navega al destino más cercano.
- "Ver detalle": abre drawer con explicación, evidencia y acción recomendada.
- "Descartar": oculta el insight en memoria.
- "Revisado": marca el insight como revisado en memoria.
- Si un insight se descarta, la notificación relacionada se marca como leída.

## Notificaciones

1. La campana genera notificaciones desde los insights visibles del usuario actual.
2. El badge muestra no leídas.
3. Cada item puede marcarse como leído al navegar.
4. "Marcar todas" guarda los ids leídos en `notifications-store`.

No hay llamadas externas ni backend.

## Inicio por rol

1. `useInsightsData()` reúne stores mock.
2. `getDashboardScopedData(user, data)` aplica filtros por scope.
3. `getDashboardKpis()` calcula KPIs reales del mock filtrado.
4. `getDashboardChart()` genera la serie del gráfico según rol y filtro activo.
5. `getQuickActionsForUser()` devuelve solo acciones permitidas.
6. `getRecentActivityForUser()` crea actividad contextual.
7. `getContextPanel()` selecciona el bloque secundario por rol.

Los roles limitados nunca consumen datos globales directamente.

## Salones, clases y entrenadores

1. Un salón puede crearse vacío desde el detalle de sede.
2. En el wizard de salón, el paso "Asignaciones" permite vincular clases y entrenadores de forma opcional.
3. Después de creado, el panel de detalle del salón permite asignar o quitar clases y entrenadores.
4. Una clase puede crearse como general/borrador sin cadena, sede ni salón.
5. Una clase también puede crearse ya ubicada, eligiendo cadena, sede y salón en el wizard de clase.
6. Al asignar una clase a un salón, la clase toma la sede del salón y se actualiza su `salonId`.
