-- ============================================================================
-- LINE UP ENTRETENIMIENTO S.A.S. — ESQUEMA COMPLETO POSTGRES + RLS (SUPABASE)
-- Basado 100% en el Documento de Levantamiento de Requerimientos v1.0 (Evolen)
-- Jerarquía de 7 niveles, Matriz de Roles 2.2, Reglas de Bloqueo 5.3 y Storage
-- ============================================================================

create schema if not exists private;

-- 1. ENUMS DEL DOMINIO
create type public.app_role as enum (
  'super_admin',
  'gerencia',
  'lider_pm',
  'contabilidad',
  'colaborador',
  'cliente_externo',
  'proveedor'
);

create type public.event_status as enum (
  'en_evaluacion',
  'aprobado',
  'en_planeacion',
  'en_produccion',
  'en_ejecucion',
  'en_cierre',
  'finalizado'
);

create type public.task_status as enum (
  'pendiente',
  'en_proceso',
  'bloqueada',
  'en_revision',
  'completada',
  'cancelada'
);

create type public.priority_level as enum (
  'baja',
  'media',
  'alta',
  'urgente'
);

-- 2. PERFILES DE USUARIO Y ROLES (Vinculado a auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  job_title text not null default 'Colaborador',
  department text not null default 'Producción y operaciones',
  role public.app_role not null default 'colaborador',
  hourly_rate_cop numeric(14, 2) not null default 65000,
  weekly_capacity_hours integer not null default 44,
  avatar_initials text not null default 'LU',
  avatar_color text not null default '#0f766e',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. NIVEL 1 & 2: ORGANIZACIÓN Y ESPACIOS / DEPARTAMENTOS
create table public.spaces (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  description text,
  color text not null default '#0d9488',
  icon text not null default 'layers',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. NIVEL 4: PROYECTOS / EVENTOS (Con código consecutivo automático EVT-YYYY-NNN)
create sequence if not exists public.event_code_seq start 1;

create table public.events (
  id bigint generated always as identity primary key,
  code text not null unique default ('EVT-' || extract(year from now())::text || '-' || lpad(nextval('public.event_code_seq')::text, 3, '0')),
  space_id bigint not null references public.spaces(id) on delete restrict,
  name text not null,
  description text not null default '',
  client_name text,
  city_venue text not null default 'Bogotá D.C.',
  leader_id uuid references public.profiles(id) on delete set null,
  start_date date not null,
  end_date date not null,
  actual_date date,
  status public.event_status not null default 'en_evaluacion',
  priority public.priority_level not null default 'alta',
  contract_value_cop numeric(16, 2) not null default 0,
  approved_budget_cop numeric(16, 2) not null default 0,
  progress_pct numeric(5, 2) not null default 0,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  closure_exception_note text,
  closure_exception_approved_by uuid references public.profiles(id) on delete set null,
  is_confidential boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index events_space_id_idx on public.events (space_id);
create index events_leader_id_idx on public.events (leader_id);
create index events_status_idx on public.events (status);

-- Miembros participantes por evento (Regla 5.3.9)
create table public.event_members (
  event_id bigint not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  member_role text not null default 'participante',
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

create index event_members_user_id_idx on public.event_members (user_id);

-- 5. NIVEL 3 & 5: CARPETAS FUNCIONALES Y FASES / ETAPAS DEL EVENTO
create table public.event_folders (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events(id) on delete cascade,
  category text not null,
  name text not null,
  drive_url text,
  created_at timestamptz not null default now()
);

create index event_folders_event_id_idx on public.event_folders (event_id);

create table public.event_phases (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events(id) on delete cascade,
  name text not null,
  color text not null default '#0284c7',
  sort_order integer not null default 0,
  start_date date,
  end_date date,
  created_at timestamptz not null default now()
);

create index event_phases_event_id_idx on public.event_phases (event_id);

-- 6. CAMPOS PERSONALIZADOS DINÁMICOS (Sección 3.3 - Sin programar)
create table public.custom_field_definitions (
  id bigint generated always as identity primary key,
  entity_type text not null check (entity_type in ('event', 'task')),
  name text not null,
  field_key text not null unique,
  field_type text not null check (field_type in ('text', 'number', 'currency', 'select', 'date', 'checkbox')),
  options jsonb not null default '[]'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 7. NIVEL 6 & 7: TAREAS, SUBTAREAS / CHECKLISTS, COMENTARIOS Y TIEMPO
create table public.tasks (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events(id) on delete cascade,
  phase_id bigint references public.event_phases(id) on delete set null,
  folder_category text not null default 'Planeación y producción',
  title text not null,
  description text not null default '',
  status public.task_status not null default 'pendiente',
  priority public.priority_level not null default 'media',
  primary_assignee_id uuid not null references public.profiles(id) on delete restrict,
  start_date date not null default current_date,
  due_date date not null,
  estimated_hours numeric(7, 2) not null default 2,
  logged_hours numeric(7, 2) not null default 0,
  recurrence_rule text check (recurrence_rule in ('none', 'daily', 'weekly', 'monthly')) default 'none',
  requires_approval boolean not null default false,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  custom_values jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tasks_event_id_idx on public.tasks (event_id);
create index tasks_phase_id_idx on public.tasks (phase_id);
create index tasks_primary_assignee_id_idx on public.tasks (primary_assignee_id);
create index tasks_due_date_status_idx on public.tasks (due_date, status);

create table public.task_assignees (
  task_id bigint not null references public.tasks(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (task_id, user_id)
);

create index task_assignees_user_id_idx on public.task_assignees (user_id);

create table public.subtasks (
  id bigint generated always as identity primary key,
  task_id bigint not null references public.tasks(id) on delete cascade,
  title text not null,
  is_completed boolean not null default false,
  assignee_id uuid references public.profiles(id) on delete set null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index subtasks_task_id_idx on public.subtasks (task_id);
create index subtasks_assignee_id_idx on public.subtasks (assignee_id);

create table public.time_entries (
  id bigint generated always as identity primary key,
  task_id bigint not null references public.tasks(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  hours numeric(6, 2) not null check (hours > 0),
  billable boolean not null default true,
  note text,
  worked_at date not null default current_date,
  created_at timestamptz not null default now()
);

create index time_entries_task_id_idx on public.time_entries (task_id);
create index time_entries_user_id_idx on public.time_entries (user_id);

create table public.comments (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events(id) on delete cascade,
  task_id bigint references public.tasks(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  mentions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index comments_event_id_idx on public.comments (event_id);
create index comments_task_id_idx on public.comments (task_id);
create index comments_author_id_idx on public.comments (author_id);

-- 8. PRESUPUESTO, GASTOS REALES Y AUTORIZACIÓN DE SOBRECOSTOS (Regla 5.3.3)
create table public.budget_items (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events(id) on delete cascade,
  category text not null,
  concept text not null,
  planned_amount_cop numeric(16, 2) not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

create index budget_items_event_id_idx on public.budget_items (event_id);

create table public.expenses (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events(id) on delete cascade,
  budget_item_id bigint references public.budget_items(id) on delete set null,
  description text not null,
  category text not null,
  amount_cop numeric(16, 2) not null check (amount_cop >= 0),
  exceeds_budget boolean not null default false,
  approval_status text not null check (approval_status in ('aprobado', 'pendiente_gerencia', 'rechazado')) default 'aprobado',
  approved_by uuid references public.profiles(id) on delete set null,
  expense_date date not null default current_date,
  alegra_account_code text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index expenses_event_id_idx on public.expenses (event_id);
create index expenses_budget_item_id_idx on public.expenses (budget_item_id);

-- 9. PROVEEDORES, ARTISTAS, SOPORTES OBLIGATORIOS Y PAGOS (Reglas 5.3.4 a 5.3.7)
create table public.event_vendors (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events(id) on delete cascade,
  vendor_user_id uuid references public.profiles(id) on delete set null,
  vendor_type text not null check (vendor_type in ('proveedor', 'artista')),
  company_or_stage_name text not null,
  nit_or_cc text not null,
  contact_name text not null,
  contact_email text not null,
  contact_phone text,
  service_description text not null,
  agreed_amount_cop numeric(16, 2) not null default 0,
  has_quotation boolean not null default false,
  has_contract boolean not null default false,
  hiring_status text not null check (hiring_status in ('cotizando', 'pendiente_contrato', 'contratado', 'finalizado')) default 'cotizando',
  requires_social_security boolean not null default true,
  created_at timestamptz not null default now()
);

create index event_vendors_event_id_idx on public.event_vendors (event_id);
create index event_vendors_vendor_user_id_idx on public.event_vendors (vendor_user_id);

create table public.vendor_documents (
  id bigint generated always as identity primary key,
  event_vendor_id bigint not null references public.event_vendors(id) on delete cascade,
  doc_type text not null check (doc_type in (
    'rut',
    'certificacion_bancaria',
    'factura_o_cuenta_cobro',
    'contrato_o_cotizacion',
    'planilla_seguridad_social'
  )),
  file_name text not null,
  storage_path text,
  drive_url text,
  status text not null check (status in ('pendiente', 'cargado', 'verificado', 'rechazado')) default 'pendiente',
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  uploaded_at timestamptz not null default now(),
  unique (event_vendor_id, doc_type)
);

create index vendor_documents_event_vendor_id_idx on public.vendor_documents (event_vendor_id);

create table public.payments (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events(id) on delete cascade,
  event_vendor_id bigint not null references public.event_vendors(id) on delete cascade,
  beneficiary_name text not null,
  concept text not null,
  gross_amount_cop numeric(16, 2) not null check (gross_amount_cop > 0),
  retefuente_cop numeric(16, 2) not null default 0,
  reteica_cop numeric(16, 2) not null default 0,
  iva_cop numeric(16, 2) not null default 0,
  net_amount_cop numeric(16, 2) generated always as (gross_amount_cop + iva_cop - retefuente_cop - reteica_cop) stored,
  tax_reviewed boolean not null default false,
  tax_reviewed_by uuid references public.profiles(id) on delete set null,
  tax_notes text,
  docs_complete boolean not null default false,
  approved_by uuid references public.profiles(id) on delete set null,
  scheduled_date date not null,
  paid_date date,
  status text not null check (status in (
    'documentacion_pendiente',
    'en_revision_contable',
    'pendiente_aprobacion',
    'listo_para_programar',
    'programado',
    'pagado'
  )) default 'documentacion_pendiente',
  alegra_voucher_ref text,
  created_at timestamptz not null default now()
);

create index payments_event_id_idx on public.payments (event_id);
create index payments_event_vendor_id_idx on public.payments (event_vendor_id);

-- Regla de Negocio 5.3.5, 5.3.6 y 5.3.7 en Base de Datos (Trigger de bloqueo obligatorio)
create or replace function public.enforce_payment_business_rules()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status in ('listo_para_programar', 'programado', 'pagado') then
    if not new.docs_complete then
      raise exception 'Bloqueo Regla 5.3.5: No se puede programar el pago sin RUT, certificación bancaria, factura/cuenta de cobro, contrato/cotización y seguridad social completos.';
    end if;
    if not new.tax_reviewed then
      raise exception 'Bloqueo Regla 5.3.6: Contabilidad debe revisar responsabilidades tributarias y registrar retenciones antes de programar el pago.';
    end if;
    if new.approved_by is null then
      raise exception 'Bloqueo Regla 5.3.7: El pago requiere aprobación del responsable designado.';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_enforce_payment_rules
  before insert or update on public.payments
  for each row execute function public.enforce_payment_business_rules();

-- 10. WIKI / DOCUMENTOS INTERNOS, AUDITORÍA Y NOTIFICACIONES
create table public.wiki_documents (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events(id) on delete cascade,
  folder_category text not null default 'Permisos y documentación',
  title text not null,
  content_md text not null default '',
  drive_url text,
  visibility_roles jsonb not null default '["super_admin","gerencia","lider_pm","contabilidad","colaborador"]'::jsonb,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create index wiki_documents_event_id_idx on public.wiki_documents (event_id);

create table public.activity_logs (
  id bigint generated always as identity primary key,
  event_id bigint references public.events(id) on delete cascade,
  task_id bigint references public.tasks(id) on delete set null,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_name text not null,
  action text not null,
  field_changed text,
  old_value text,
  new_value text,
  created_at timestamptz not null default now()
);

create index activity_logs_event_id_idx on public.activity_logs (event_id);

create table public.notifications (
  id bigint generated always as identity primary key,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  category text not null default 'sistema',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index notifications_recipient_id_idx on public.notifications (recipient_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) — Basado en Matriz de Roles 2.2 y Regla 5.3.9
-- ============================================================================

create or replace function private.current_app_role()
returns public.app_role
language sql
security definer
stable
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid());
$$;

create or replace function private.can_access_event(target_event_id bigint)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('super_admin', 'gerencia', 'contabilidad')
  )
  or exists (
    select 1 from public.events e
    where e.id = target_event_id and e.leader_id = (select auth.uid())
  )
  or exists (
    select 1 from public.event_members em
    where em.event_id = target_event_id and em.user_id = (select auth.uid())
  );
$$;

create or replace function private.can_view_costs(target_event_id bigint)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and (
        p.role in ('super_admin', 'gerencia', 'contabilidad')
        or (p.role = 'lider_pm' and (select private.can_access_event(target_event_id)))
      )
  );
$$;

revoke execute on function private.current_app_role() from public, anon;
revoke execute on function private.can_access_event(bigint) from public, anon;
revoke execute on function private.can_view_costs(bigint) from public, anon;

alter table public.profiles enable row level security;
alter table public.spaces enable row level security;
alter table public.events enable row level security;
alter table public.event_members enable row level security;
alter table public.event_folders enable row level security;
alter table public.event_phases enable row level security;
alter table public.custom_field_definitions enable row level security;
alter table public.tasks enable row level security;
alter table public.task_assignees enable row level security;
alter table public.subtasks enable row level security;
alter table public.time_entries enable row level security;
alter table public.comments enable row level security;
alter table public.budget_items enable row level security;
alter table public.expenses enable row level security;
alter table public.event_vendors enable row level security;
alter table public.vendor_documents enable row level security;
alter table public.payments enable row level security;
alter table public.wiki_documents enable row level security;
alter table public.activity_logs enable row level security;
alter table public.notifications enable row level security;

create policy profiles_select_authenticated on public.profiles
  for select to authenticated using ((select auth.uid()) is not null);

create policy profiles_update_self on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy spaces_select_authenticated on public.spaces
  for select to authenticated using ((select auth.uid()) is not null);

create policy events_select_policy on public.events
  for select to authenticated using ((select private.can_access_event(id)));

create policy events_insert_policy on public.events
  for insert to authenticated
  with check ((select private.current_app_role()) in ('super_admin', 'gerencia', 'lider_pm'));

create policy events_update_policy on public.events
  for update to authenticated
  using ((select private.can_access_event(id)) and (select private.current_app_role()) in ('super_admin', 'gerencia', 'lider_pm'))
  with check ((select private.can_access_event(id)));

create policy events_delete_policy on public.events
  for delete to authenticated
  using ((select private.current_app_role()) in ('super_admin', 'gerencia'));

create policy tasks_select_policy on public.tasks
  for select to authenticated using ((select private.can_access_event(event_id)));

create policy tasks_write_policy on public.tasks
  for all to authenticated
  using ((select private.can_access_event(event_id)) and (select private.current_app_role()) in ('super_admin', 'gerencia', 'lider_pm', 'colaborador'))
  with check ((select private.can_access_event(event_id)));

-- Costos y Pagos protegidos estrictamente según Matriz 2.2 y Regla 2.3 (Confidencialidad)
create policy budget_items_cost_policy on public.budget_items
  for all to authenticated
  using ((select private.can_view_costs(event_id)))
  with check ((select private.can_view_costs(event_id)));

create policy expenses_cost_policy on public.expenses
  for all to authenticated
  using ((select private.can_view_costs(event_id)))
  with check ((select private.can_view_costs(event_id)));

create policy payments_cost_policy on public.payments
  for all to authenticated
  using ((select private.can_view_costs(event_id)))
  with check ((select private.can_view_costs(event_id)));

create policy vendor_self_or_event_policy on public.event_vendors
  for select to authenticated
  using (
    vendor_user_id = (select auth.uid())
    or (select private.can_access_event(event_id))
  );

create policy vendor_docs_policy on public.vendor_documents
  for all to authenticated
  using (
    exists (
      select 1 from public.event_vendors ev
      where ev.id = event_vendor_id
        and (ev.vendor_user_id = (select auth.uid()) or (select private.can_access_event(ev.event_id)))
    )
  )
  with check (
    exists (
      select 1 from public.event_vendors ev
      where ev.id = event_vendor_id
        and (ev.vendor_user_id = (select auth.uid()) or (select private.can_access_event(ev.event_id)))
    )
  );

create policy notifications_own_policy on public.notifications
  for all to authenticated
  using (recipient_id = (select auth.uid()))
  with check (recipient_id = (select auth.uid()));
