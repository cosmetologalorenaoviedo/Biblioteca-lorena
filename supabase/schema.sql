-- =====================================================================
--  LORENA OVIEDO – BIBLIOTECA DIGITAL
--  Pegá TODO este archivo en Supabase → SQL Editor → Run (una sola vez)
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------- Categorías ----------
create table if not exists categorias (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  slug text not null unique,
  orden int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Ebooks ----------
create table if not exists ebooks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  titulo text not null,
  subtitulo text,
  descripcion text not null default '',
  precio integer not null check (precio >= 0),          -- en guaraníes, sin decimales
  temario text[] not null default '{}',
  publico text not null default '',
  paginas integer,
  categoria_id uuid references categorias(id) on delete set null,
  portada_url text,
  pdf_path text,              -- archivo completo (bucket privado "ebooks")
  muestra_path text,          -- muestra generada (bucket privado "muestras")
  paginas_muestra integer not null default 5,
  permitir_descarga boolean not null default true,
  publicado boolean not null default false,
  destacado boolean not null default false,
  nuevo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ebooks_publicado_idx on ebooks(publicado);

-- ---------- Pedidos ----------
create table if not exists pedidos (
  id uuid primary key default gen_random_uuid(),
  numero bigserial unique,
  email text not null,
  nombre text not null,
  telefono text not null,
  documento text not null,
  ruc text,
  razon_social text,
  metodo text not null check (metodo in ('pagopar','transferencia')),
  estado text not null default 'pendiente'
    check (estado in ('pendiente','pagado','cancelado','reversado')),
  total integer not null,
  pagopar_hash text unique,
  pagopar_numero text,
  forma_pago text,
  comprobante_ref text,       -- referencia de transferencia informada por el cliente
  verificado_por text,        -- 'pagopar' o el correo de la administradora
  pagado_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists pedidos_email_idx on pedidos(lower(email));
create index if not exists pedidos_estado_idx on pedidos(estado);

create table if not exists pedido_items (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references pedidos(id) on delete cascade,
  ebook_id uuid references ebooks(id) on delete set null,
  titulo text not null,
  precio integer not null
);

-- ---------- Accesos (quién compró qué) ----------
create table if not exists accesos (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  ebook_id uuid not null references ebooks(id) on delete cascade,
  pedido_id uuid references pedidos(id) on delete set null,
  copia_path text,            -- copia con marca de agua personal (bucket "entregas")
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  unique (email, ebook_id)
);

-- ---------- Enlaces de descarga individuales ----------
create table if not exists enlaces_descarga (
  token text primary key,
  acceso_id uuid not null references accesos(id) on delete cascade,
  expira_at timestamptz not null,
  usos integer not null default 0,
  max_usos integer not null default 3,
  created_at timestamptz not null default now()
);

-- ---------- Registro de avisos de la pasarela ----------
create table if not exists eventos_pago (
  id bigserial primary key,
  pedido_id uuid references pedidos(id) on delete set null,
  origen text not null,
  datos jsonb not null,
  valido boolean not null,
  created_at timestamptz not null default now()
);

-- ---------- Ajustes editables desde el panel ----------
create table if not exists ajustes (
  clave text primary key,
  valor text not null default ''
);

insert into ajustes (clave, valor) values
  ('frase_bienvenida', 'Conocimiento científico para elevar tu práctica en cosmetología.'),
  ('presentacion', 'Cosmetóloga y educadora. Ebooks claros, actualizados y basados en evidencia para profesionales y estudiantes de la estética.'),
  ('bio_autora', 'Soy Lorena Oviedo, cosmetóloga y educadora. Desde mi consultorio y mis cursos acompaño a profesionales que quieren entender la piel con rigor científico y aplicarlo con seguridad en cabina. Cada ebook de esta biblioteca reúne lo que enseño en mis formaciones, ordenado para que puedas estudiarlo a tu ritmo.'),
  ('foto_autora_url', ''),
  ('datos_transferencia', 'Banco: (completar)
Titular: Lorena Oviedo
Cuenta N°: (completar)
CI / RUC: (completar)
Alias: (completar)'),
  ('whatsapp', '595993507248'),
  ('instagram', 'oviedolorenacosmetologa')
on conflict (clave) do nothing;

insert into categorias (nombre, slug, orden) values
  ('Acné','acne',1),
  ('Activos cosméticos','activos-cosmeticos',2),
  ('Dermocosmética','dermocosmetica',3),
  ('Microagujas','microagujas',4),
  ('Peelings','peelings',5),
  ('Tratamientos faciales','tratamientos-faciales',6),
  ('Ciencia de la piel','ciencia-de-la-piel',7)
on conflict (slug) do nothing;

-- ---------- Seguridad ----------
-- Toda la lectura/escritura pasa por el servidor del sitio (clave de servicio).
-- Activamos RLS sin políticas públicas: nadie puede leer la base directamente desde el navegador.
alter table categorias enable row level security;
alter table ebooks enable row level security;
alter table pedidos enable row level security;
alter table pedido_items enable row level security;
alter table accesos enable row level security;
alter table enlaces_descarga enable row level security;
alter table eventos_pago enable row level security;
alter table ajustes enable row level security;

-- ---------- Almacenamiento ----------
insert into storage.buckets (id, name, public) values
  ('portadas','portadas', true),     -- portadas y foto de la autora (públicas)
  ('ebooks','ebooks', false),        -- PDF completos (PRIVADO)
  ('muestras','muestras', false),    -- muestras (privadas, se ven con enlace temporal)
  ('entregas','entregas', false)     -- copias con marca de agua por compradora (PRIVADO)
on conflict (id) do nothing;
