-- DeliverHub — Freelancer Client Portal
-- Run this in your Supabase SQL Editor (supabase.com → your project → SQL Editor)

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (one per user, stores branding + business name)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  business_name text,
  logo_url text,
  primary_color text default '#6366f1',
  created_at timestamptz default now()
);

-- Clients table (each freelancer's clients)
create table clients (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  email text,
  portal_token text unique default encode(gen_random_bytes(16), 'hex'),
  portal_password text, -- optional: bcrypt hash, null = no password
  created_at timestamptz default now()
);

-- Workspaces table (projects — one client can have multiple)
create table workspaces (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  client_id uuid references clients on delete cascade not null,
  name text not null,
  description text,
  status text default 'active' check (status in ('active', 'completed', 'archived')),
  created_at timestamptz default now()
);

-- Files table (uploaded deliverables)
create table files (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references workspaces on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  storage_path text not null,
  file_type text,
  file_size bigint,
  approval_status text default 'pending' check (approval_status in ('pending', 'approved', 'revision_requested')),
  client_note text,
  created_at timestamptz default now()
);

-- Invoices table (simple invoice tracking per workspace)
create table invoices (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references workspaces on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  amount numeric(10,2) not null,
  currency text default 'USD',
  status text default 'unpaid' check (status in ('unpaid', 'paid', 'overdue')),
  due_date date,
  created_at timestamptz default now()
);

-- Activity log (for clients to see what changed)
create table activity (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references workspaces on delete cascade not null,
  event_type text not null, -- 'file_uploaded', 'file_approved', 'revision_requested', 'invoice_created'
  description text not null,
  created_at timestamptz default now()
);

-- RLS (Row Level Security) — users only see their own data
alter table profiles enable row level security;
alter table clients enable row level security;
alter table workspaces enable row level security;
alter table files enable row level security;
alter table invoices enable row level security;
alter table activity enable row level security;

-- Profiles policies
create policy "Users can manage their own profile"
  on profiles for all using (auth.uid() = id);

-- Clients policies
create policy "Users can manage their own clients"
  on clients for all using (auth.uid() = user_id);

-- Workspaces policies
create policy "Users can manage their own workspaces"
  on workspaces for all using (auth.uid() = user_id);

-- Files policies
create policy "Users can manage their own files"
  on files for all using (auth.uid() = user_id);

-- Allow public read of files (for client portal — we check portal_token in the app)
create policy "Public can read files via workspace"
  on files for select using (true);

-- Invoices policies
create policy "Users can manage their own invoices"
  on invoices for all using (auth.uid() = user_id);

create policy "Public can read invoices"
  on invoices for select using (true);

-- Activity policies
create policy "Users can manage activity"
  on activity for all using (
    workspace_id in (select id from workspaces where user_id = auth.uid())
  );

create policy "Public can read activity"
  on activity for select using (true);

-- Allow public to read workspaces (for client portal)
create policy "Public can read workspaces"
  on workspaces for select using (true);

-- Allow public to read clients (to verify portal token)
create policy "Public can read clients by token"
  on clients for select using (true);

-- Allow public to update file approval status (clients approve/request revision)
create policy "Public can update file approval"
  on files for update using (true) with check (true);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id)
  values (new.id);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Storage bucket for deliverables
insert into storage.buckets (id, name, public) values ('deliverables', 'deliverables', true);

create policy "Authenticated users can upload files"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'deliverables');

create policy "Anyone can view files"
  on storage.objects for select
  using (bucket_id = 'deliverables');

create policy "Users can delete their own files"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'deliverables' and auth.uid()::text = (storage.foldername(name))[1]);
