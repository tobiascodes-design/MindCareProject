-- Create the ai_chat_messages table
create table public.ai_chat_messages (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.ai_chat_messages enable row level security;

-- Create RLS policies
create policy "Users can view their own chat messages"
  on public.ai_chat_messages for select
  using (auth.uid() = user_id);

create policy "Users can insert chat messages"
  on public.ai_chat_messages for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own chat messages"
  on public.ai_chat_messages for delete
  using (auth.uid() = user_id);