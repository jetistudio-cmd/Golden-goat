-- Drop all existing tables (in correct order due to foreign keys)
DROP TABLE IF EXISTS public.activity_participants CASCADE;
DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.expenses CASCADE;
DROP TABLE IF EXISTS public.bookings CASCADE;
DROP TABLE IF EXISTS public.activities CASCADE;
DROP TABLE IF EXISTS public.guests CASCADE;
DROP TABLE IF EXISTS public.pricing_config CASCADE;
DROP TABLE IF EXISTS public.user_roles CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Drop existing types
DROP TYPE IF EXISTS public.app_role CASCADE;
DROP TYPE IF EXISTS public.booking_type CASCADE;
DROP TYPE IF EXISTS public.payment_status CASCADE;
DROP TYPE IF EXISTS public.trek_level CASCADE;

-- Drop existing functions
DROP FUNCTION IF EXISTS public.has_role CASCADE;
DROP FUNCTION IF EXISTS public.is_staff_or_admin CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user CASCADE;
DROP FUNCTION IF EXISTS public.update_updated_at_column CASCADE;

-- Create enums
CREATE TYPE public.app_role AS ENUM ('admin', 'staff');
CREATE TYPE public.booking_type AS ENUM ('guesthouse', 'campervan', 'day_hike', 'multi_day_trek', 'private_trek', 'shuttle');
CREATE TYPE public.payment_status AS ENUM ('pending', 'partial', 'paid', 'refunded');
CREATE TYPE public.trek_level AS ENUM ('beginner', 'intermediate', 'advanced');

-- Create profiles table
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    preferred_language TEXT DEFAULT 'en',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create user_roles table
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role app_role NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Create guests table
CREATE TABLE public.guests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    country TEXT,
    dietary_requirements TEXT,
    notes TEXT,
    is_vip BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create bookings table
CREATE TABLE public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    guest_id UUID REFERENCES public.guests(id) ON DELETE SET NULL,
    booking_type booking_type NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    adults INTEGER NOT NULL DEFAULT 1,
    children INTEGER DEFAULT 0,
    half_board BOOLEAN DEFAULT false,
    full_board BOOLEAN DEFAULT false,
    shuttle_pickup TEXT,
    shuttle_dropoff TEXT,
    total_price NUMERIC NOT NULL DEFAULT 0,
    payment_status payment_status DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create activities table
CREATE TABLE public.activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    activity_type TEXT NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    trek_level trek_level,
    max_participants INTEGER DEFAULT 8,
    current_participants INTEGER DEFAULT 0,
    base_price NUMERIC NOT NULL DEFAULT 0,
    extra_person_price NUMERIC DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create activity_participants table
CREATE TABLE public.activity_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    activity_id UUID NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
    guest_id UUID REFERENCES public.guests(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create payments table
CREATE TABLE public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
    amount NUMERIC NOT NULL,
    currency TEXT NOT NULL DEFAULT 'EUR',
    payment_method TEXT NOT NULL,
    paid_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    stripe_payment_id TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create expenses table
CREATE TABLE public.expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    description TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    category TEXT NOT NULL,
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create pricing_config table
CREATE TABLE public.pricing_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    config_key TEXT NOT NULL UNIQUE,
    config_value NUMERIC NOT NULL,
    description TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create helper functions
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = _user_id
          AND role = _role
    )
$$;

CREATE OR REPLACE FUNCTION public.is_staff_or_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = _user_id
          AND role IN ('admin', 'staff')
    )
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (user_id, full_name, email)
    VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email), NEW.email);
    RETURN NEW;
END;
$$;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_guests_updated_at BEFORE UPDATE ON public.guests
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON public.bookings
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_activities_updated_at BEFORE UPDATE ON public.activities
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_pricing_config_updated_at BEFORE UPDATE ON public.pricing_config
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create trigger for new user profile creation
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_config ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Staff can view all profiles" ON public.profiles FOR SELECT USING (is_staff_or_admin(auth.uid()));

-- RLS Policies for user_roles
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL USING (has_role(auth.uid(), 'admin'));

-- RLS Policies for guests (staff/admin only)
CREATE POLICY "Staff can view guests" ON public.guests FOR SELECT USING (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can insert guests" ON public.guests FOR INSERT WITH CHECK (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can update guests" ON public.guests FOR UPDATE USING (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can delete guests" ON public.guests FOR DELETE USING (is_staff_or_admin(auth.uid()));

-- RLS Policies for bookings (staff/admin only)
CREATE POLICY "Staff can view bookings" ON public.bookings FOR SELECT USING (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can insert bookings" ON public.bookings FOR INSERT WITH CHECK (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can update bookings" ON public.bookings FOR UPDATE USING (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can delete bookings" ON public.bookings FOR DELETE USING (is_staff_or_admin(auth.uid()));

-- RLS Policies for activities (staff/admin only)
CREATE POLICY "Staff can view activities" ON public.activities FOR SELECT USING (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can insert activities" ON public.activities FOR INSERT WITH CHECK (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can update activities" ON public.activities FOR UPDATE USING (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can delete activities" ON public.activities FOR DELETE USING (is_staff_or_admin(auth.uid()));

-- RLS Policies for activity_participants (staff/admin only)
CREATE POLICY "Staff can view participants" ON public.activity_participants FOR SELECT USING (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can insert participants" ON public.activity_participants FOR INSERT WITH CHECK (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can update participants" ON public.activity_participants FOR UPDATE USING (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can delete participants" ON public.activity_participants FOR DELETE USING (is_staff_or_admin(auth.uid()));

-- RLS Policies for payments (staff/admin only)
CREATE POLICY "Staff can view payments" ON public.payments FOR SELECT USING (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can insert payments" ON public.payments FOR INSERT WITH CHECK (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can update payments" ON public.payments FOR UPDATE USING (is_staff_or_admin(auth.uid()));

-- RLS Policies for expenses (staff/admin only)
CREATE POLICY "Staff can view expenses" ON public.expenses FOR SELECT USING (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can insert expenses" ON public.expenses FOR INSERT WITH CHECK (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can update expenses" ON public.expenses FOR UPDATE USING (is_staff_or_admin(auth.uid()));
CREATE POLICY "Staff can delete expenses" ON public.expenses FOR DELETE USING (is_staff_or_admin(auth.uid()));

-- RLS Policies for pricing_config
CREATE POLICY "Staff can view pricing" ON public.pricing_config FOR SELECT USING (is_staff_or_admin(auth.uid()));
CREATE POLICY "Admins can manage pricing" ON public.pricing_config FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Insert default pricing config
INSERT INTO public.pricing_config (config_key, config_value, description) VALUES
    ('guesthouse_per_night', 35, 'Price per person per night at guesthouse'),
    ('campervan_per_night', 17.5, 'Price per person per night for campervan spot (50% of guesthouse)'),
    ('half_board_supplement', 15, 'Additional price for half board per person per day'),
    ('full_board_supplement', 25, 'Additional price for full board per person per day'),
    ('child_discount_percent', 20, 'Discount percentage for children under 12'),
    ('day_hike_base_price', 40, 'Base price for day hike'),
    ('multi_day_trek_per_day', 60, 'Price per day for multi-day trek'),
    ('private_trek_base_price', 100, 'Base price for private trek'),
    ('shuttle_base_price', 30, 'Base price for shuttle service');