-- Create app role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'staff');

-- Create user_roles table for role-based access
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles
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

-- Create function to check if user is staff or admin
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

-- RLS policies for user_roles
CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles"
ON public.user_roles FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert roles"
ON public.user_roles FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete roles"
ON public.user_roles FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));

-- Create profiles table
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    preferred_language TEXT DEFAULT 'en' CHECK (preferred_language IN ('en', 'sq')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view all profiles"
ON public.profiles FOR SELECT
USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = user_id);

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
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view all guests"
ON public.guests FOR SELECT
USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can insert guests"
ON public.guests FOR INSERT
WITH CHECK (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can update guests"
ON public.guests FOR UPDATE
USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can delete guests"
ON public.guests FOR DELETE
USING (public.is_staff_or_admin(auth.uid()));

-- Create booking_type enum
CREATE TYPE public.booking_type AS ENUM (
    'guesthouse',
    'campervan',
    'day_hike',
    'multi_day_trek',
    'private_trek',
    'shuttle'
);

-- Create payment_status enum
CREATE TYPE public.payment_status AS ENUM ('pending', 'partial', 'paid', 'refunded');

-- Create bookings table
CREATE TABLE public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    guest_id UUID REFERENCES public.guests(id) ON DELETE SET NULL,
    booking_type booking_type NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    adults INTEGER NOT NULL DEFAULT 1,
    children INTEGER DEFAULT 0,
    total_price DECIMAL(10,2) NOT NULL DEFAULT 0,
    payment_status payment_status DEFAULT 'pending',
    half_board BOOLEAN DEFAULT false,
    full_board BOOLEAN DEFAULT false,
    shuttle_pickup TEXT,
    shuttle_dropoff TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view all bookings"
ON public.bookings FOR SELECT
USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can insert bookings"
ON public.bookings FOR INSERT
WITH CHECK (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can update bookings"
ON public.bookings FOR UPDATE
USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can delete bookings"
ON public.bookings FOR DELETE
USING (public.is_staff_or_admin(auth.uid()));

-- Create trek_level enum
CREATE TYPE public.trek_level AS ENUM ('beginner', 'intermediate', 'advanced');

-- Create activities table for treks and day activities
CREATE TABLE public.activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    activity_type TEXT NOT NULL, -- 'day_hike', 'multi_day_trek', 'shuttle', 'custom'
    trek_level trek_level,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    max_participants INTEGER DEFAULT 8,
    current_participants INTEGER DEFAULT 0,
    base_price DECIMAL(10,2) NOT NULL DEFAULT 0,
    extra_person_price DECIMAL(10,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view all activities"
ON public.activities FOR SELECT
USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can insert activities"
ON public.activities FOR INSERT
WITH CHECK (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can update activities"
ON public.activities FOR UPDATE
USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can delete activities"
ON public.activities FOR DELETE
USING (public.is_staff_or_admin(auth.uid()));

-- Create activity_participants linking table
CREATE TABLE public.activity_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    activity_id UUID REFERENCES public.activities(id) ON DELETE CASCADE NOT NULL,
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE NOT NULL,
    guest_id UUID REFERENCES public.guests(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.activity_participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view all participants"
ON public.activity_participants FOR SELECT
USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can insert participants"
ON public.activity_participants FOR INSERT
WITH CHECK (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can delete participants"
ON public.activity_participants FOR DELETE
USING (public.is_staff_or_admin(auth.uid()));

-- Create payments table
CREATE TABLE public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method TEXT NOT NULL, -- 'stripe', 'cash', 'bank_transfer'
    stripe_payment_id TEXT,
    notes TEXT,
    paid_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view all payments"
ON public.payments FOR SELECT
USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can insert payments"
ON public.payments FOR INSERT
WITH CHECK (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can update payments"
ON public.payments FOR UPDATE
USING (public.is_staff_or_admin(auth.uid()));

-- Create expenses table for tracking business costs
CREATE TABLE public.expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category TEXT NOT NULL, -- 'shuttle_fuel', 'food', 'supplies', 'maintenance', 'other'
    description TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view all expenses"
ON public.expenses FOR SELECT
USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can insert expenses"
ON public.expenses FOR INSERT
WITH CHECK (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can update expenses"
ON public.expenses FOR UPDATE
USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Staff can delete expenses"
ON public.expenses FOR DELETE
USING (public.is_staff_or_admin(auth.uid()));

-- Create pricing configuration table
CREATE TABLE public.pricing_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    config_key TEXT NOT NULL UNIQUE,
    config_value DECIMAL(10,2) NOT NULL,
    description TEXT,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.pricing_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view pricing"
ON public.pricing_config FOR SELECT
USING (public.is_staff_or_admin(auth.uid()));

CREATE POLICY "Admins can update pricing"
ON public.pricing_config FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert pricing"
ON public.pricing_config FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Insert default pricing values
INSERT INTO public.pricing_config (config_key, config_value, description) VALUES
('room_rate_per_night', 60, 'Base room rate per night'),
('campervan_rate_multiplier', 0.5, 'Campervan rate as percentage of room rate'),
('day_hike_base_price', 150, 'One-day goat hike base price'),
('day_hike_extra_person', 30, 'Extra person rate for day hike'),
('half_board_rate', 20, 'Half board rate per person per day'),
('full_board_rate', 35, 'Full board rate per person per day'),
('child_discount', 0.2, 'Children under 12 discount percentage'),
('shuttle_tirana', 100, 'Shuttle from/to Tirana'),
('shuttle_kukes', 50, 'Shuttle from/to Kukes'),
('shuttle_peshkopi', 30, 'Shuttle from/to Peshkopi');

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Add triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_guests_updated_at
    BEFORE UPDATE ON public.guests
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at
    BEFORE UPDATE ON public.bookings
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_activities_updated_at
    BEFORE UPDATE ON public.activities
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_pricing_config_updated_at
    BEFORE UPDATE ON public.pricing_config
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, full_name, email)
    VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email), NEW.email);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for auto-profile creation
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();