-- Add parent_id column for family relationships (children under a primary guest)
ALTER TABLE public.guests 
ADD COLUMN parent_id uuid REFERENCES public.guests(id) ON DELETE SET NULL;

-- Add is_child column to easily identify children
ALTER TABLE public.guests 
ADD COLUMN is_child boolean DEFAULT false;

-- Add age column for children
ALTER TABLE public.guests 
ADD COLUMN age integer;

-- Create index for faster family lookups
CREATE INDEX idx_guests_parent_id ON public.guests(parent_id);