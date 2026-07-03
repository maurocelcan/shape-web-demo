# Shape Backoffice — UI Patterns

## Patrón de sección estándar

Todas las secciones del backoffice siguen este patrón:

```
<SectionHero eyebrow="..." title="..." stats={[...]} action={<CreateButton>} />
<FilterTabs + SearchInput>
<DataTable columns={...} data={...} />
<Pagination />
<Modals />
```

## SectionHero

Gradiente oscuro púrpura con glow sutil. Siempre presente en cada módulo.
Contiene: eyebrow (tracking-widest, muted), title (Bebas Neue 5xl), stats (cifras clave), action (CTA button).

## DataTable

Componente genérico `DataTable<T extends object>` con columnas tipadas.
- Header: 10px, tracking-[0.15em], uppercase, color #3A3A55
- Rows: hover:bg-[#111118], divide-y divide-[#14141E]
- Fondo: bg-[#0C0C14]

## FilterTabs

Tabs de filtro horizontal. Active: bg-[#9745F5]/20 text-[#9745F5]. Siempre acompañado de SearchInput a la derecha.

## DotBadge

Badge con dot de color. Soporta: active, inactive, pending, suspended, operativa, mantenimiento, paid, overdue, cancelled, scheduled, in_progress, completed.

## Colores de estado
- active/operativa: green-400
- pending/mantenimiento: yellow-400  
- inactive: #555570
- suspended/overdue: red-400
- scheduled: #44C8F5

## Botones
- Primary (CTA): bg-[#9745F5] — purple sólido
- Secondary: bg-[#44C8F5] — cyan
- Outline: border-[#2A2A3A]
- Ghost: transparente, hover bg-[#16162A]

## RowActions
Iconos pequeños de 7×7 al final de cada fila: view (cyan), edit (purple), delete (red).

## Tipografía en tablas
- Nombre principal: font-semibold text-white 13px
- Subtexto: text-[#555570] 11px
- Valores numéricos: font-bold text-white
