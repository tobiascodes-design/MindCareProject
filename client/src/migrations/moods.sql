-- Create the moods table
create table public.moods (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  date date not null,
  mood text not null,
  note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, date)
);

-- Enable RLS
alter table public.moods enable row level security;

-- Create RLS policies
create policy "Users can view their own moods"
  on public.moods for select
  using (auth.uid() = user_id);

create policy "Users can insert their own moods"
  on public.moods for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own moods"
  on public.moods for update
  using (auth.uid() = user_id);

create policy "Users can delete their own moods"
  on public.moods for delete
  using (auth.uid() = user_id);