# Line Up Entretenimiento S.A.S. — Work OS & Gestión de Eventos

Plataforma colaborativa tipo **Monday.com + ClickUp + Asana** construida a medida según el **Documento de Levantamiento de Requerimientos v1.0 (Evolen · Line Up Entretenimiento)**.

## Módulos incluidos en este despliegue

1. **Inicio de Sesión Completo y Matriz de Roles (Secciones 2.2 y 9)**:
   - Login con correo y contraseña, creación de cuenta (con autorización Ley 1581 Habeas Data Colombia), recuperación de acceso y selector rápido de 6 perfiles para validar permisos en vivo (`Super Admin`, `Gerencia`, `Líder PM`, `Contabilidad`, `Colaborador` con ocultamiento automático de costos confidenciales, y `Proveedor / Tercero`).
2. **Jerarquía de 7 Niveles + Campos Personalizados Sin Programar (Sección 3)**:
   - Workspace → 5 Espacios/Áreas → 6 Carpetas funcionales → Eventos con código consecutivo automático (`EVT-2026-NNN`) → Etapas → Tareas → Subtareas/Checklists + creador dinámico de columnas personalizadas.
3. **Vistas de Trabajo Sincronizadas (Sección 4.A)**:
   - **Dashboard Gerencial** con KPIs estratégicos, semáforos SLA, exportación Excel/CSV, impresión PDF corporativo y programación de reportes semanales.
   - **Mi Trabajo** (bandeja personal de entregas vencidas, hoy, próximas y aprobaciones por rol).
   - **Vista de Lista Agrupable** (por etapa, estado, responsable o prioridad con edición en línea).
   - **Tablero Kanban** con Drag & Drop entre los 6 estados del ciclo de vida.
   - **Vista de Tabla (Hoja de Cálculo tipo Excel)** con edición directa en celda y columnas dinámicas.
   - **Calendario Maestro** (mensual y agenda de eventos, entregas y pagos).
   - **Cronograma Visual (Gantt) y Carga de Trabajo (Workload)** con cronómetro integrado.
4. **Control Financiero COP, Proveedores, Artistas y Bloqueos de Pago (Secciones 5.3 y 7.1)**:
   - Presupuesto vs. gasto real + costo hora equipo en COP, bloqueo y autorización gerencial de sobrecostos (Regla 5.3.3) y exportación contable compatible con **Alegra ERP**.
   - Matriz obligatoria de los **5 documentos para pago** (`RUT`, `Certificación Bancaria`, `Factura/Cuenta de Cobro`, `Contrato/Cotización`, `Planilla Seguridad Social PILA`), cálculo de retenciones (`ReteFuente`, `ReteICA`, `IVA`) y bloqueo automático de programación de pagos (Reglas 5.3.4 – 5.3.7).
5. **Wiki Documental + Google Drive, Plantillas en 1 Clic, Formularios Intake, 10 Automatizaciones y Copiloto IA (Secciones 4.B, 4.C y 6)**.

## Activación posterior de Supabase (Lista en 1 paso)

El cliente SSR (`@supabase/ssr` + `src/proxy.ts` de Next.js 16) y el esquema completo ya están integrados:

1. Ejecuta [`supabase/migrations/001_lineup_entretenimiento_schema.sql`](./supabase/migrations/001_lineup_entretenimiento_schema.sql) en el SQL Editor de tu nuevo proyecto Supabase.
2. Configura en Vercel (`Environment Variables`) o en `.env.local`:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://<tu-proyecto>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<tu-publishable-o-anon-key>
   ```
3. Redespliega en Vercel: la autenticación SSR y las políticas RLS se activarán automáticamente.
