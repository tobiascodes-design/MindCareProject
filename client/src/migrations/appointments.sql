-- Create the appointments table
create table public.appointments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  date_time timestamp with time zone not null,
  note text,
  status text not null check (status in ('scheduled', 'canceled', 'completed')) default 'scheduled',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, date_time)
);

-- Enable RLS
alter table public.appointments enable row level security;

-- Create RLS policies
create policy "Users can view their own appointments"
  on public.appointments for select
  using (auth.uid() = user_id);

create policy "Users can insert appointments"
  on public.appointments for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own appointments"
  on public.appointments for update
  using (auth.uid() = user_id);

create policy "Users can delete their own appointments"
  on public.appointments for delete
  using (auth.uid() = user_id);