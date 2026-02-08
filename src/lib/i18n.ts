// Internationalization - English and Albanian translations

export type Language = 'en' | 'sq';

export const translations = {
  en: {
    // Navigation
    dashboard: 'Dashboard',
    bookings: 'Bookings',
    guests: 'Guests',
    activities: 'Activities',
    finances: 'Finances',
    settings: 'Settings',
    logout: 'Log out',
    login: 'Log in',
    
    // Dashboard
    todayArrivals: "Today's Arrivals",
    todayDepartures: "Today's Departures",
    upcomingTreks: 'Upcoming Treks',
    monthlyRevenue: 'Monthly Revenue',
    occupancyRate: 'Occupancy Rate',
    pendingBookings: 'Pending Bookings',
    recentActivity: 'Recent Activity',
    quickActions: 'Quick Actions',
    newBooking: 'New Booking',
    newGuest: 'New Guest',
    addExpense: 'Add Expense',
    
    // Booking types
    guesthouse: 'Guesthouse',
    campervan: 'Campervan',
    dayHike: 'Day Hike',
    multiDayTrek: 'Multi-day Trek',
    privateTrek: 'Private Trek',
    shuttle: 'Shuttle',
    
    // Payment status
    pending: 'Pending',
    partial: 'Partial',
    paid: 'Paid',
    refunded: 'Refunded',
    
    // Guest management
    guestName: 'Guest Name',
    email: 'Email',
    phone: 'Phone',
    country: 'Country',
    dietaryRequirements: 'Dietary Requirements',
    notes: 'Notes',
    vip: 'VIP',
    stayHistory: 'Stay History',
    
    // Booking management
    checkIn: 'Check-in',
    checkOut: 'Check-out',
    adults: 'Adults',
    children: 'Children',
    totalPrice: 'Total Price',
    paymentStatus: 'Payment Status',
    halfBoard: 'Half Board',
    fullBoard: 'Full Board',
    
    // Activities
    trekLevel: 'Trek Level',
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    participants: 'Participants',
    maxParticipants: 'Max Participants',
    
    // Financial
    revenue: 'Revenue',
    expenses: 'Expenses',
    profit: 'Profit',
    payments: 'Payments',
    invoices: 'Invoices',
    
    // Common actions
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    add: 'Add',
    view: 'View',
    search: 'Search',
    filter: 'Filter',
    export: 'Export',
    
    // Auth
    signIn: 'Sign In',
    signUp: 'Sign Up',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    fullName: 'Full Name',
    welcomeBack: 'Welcome back',
    enterCredentials: 'Enter your credentials to access the management system',
  },
  sq: {
    // Navigation
    dashboard: 'Paneli',
    bookings: 'Rezervimet',
    guests: 'Mysafirët',
    activities: 'Aktivitetet',
    finances: 'Financat',
    settings: 'Cilësimet',
    logout: 'Dilni',
    login: 'Hyni',
    
    // Dashboard
    todayArrivals: 'Ardhjet e Sotme',
    todayDepartures: 'Nisjet e Sotme',
    upcomingTreks: 'Ecjet e Ardhshme',
    monthlyRevenue: 'Të Ardhurat Mujore',
    occupancyRate: 'Shkalla e Zënies',
    pendingBookings: 'Rezervime në Pritje',
    recentActivity: 'Aktiviteti i Fundit',
    quickActions: 'Veprime të Shpejta',
    newBooking: 'Rezervim i Ri',
    newGuest: 'Mysafir i Ri',
    addExpense: 'Shto Shpenzim',
    
    // Booking types
    guesthouse: 'Bujtina',
    campervan: 'Furgon Kampi',
    dayHike: 'Ecje Ditore',
    multiDayTrek: 'Ecje Shumëditore',
    privateTrek: 'Ecje Private',
    shuttle: 'Transfertë',
    
    // Payment status
    pending: 'Në Pritje',
    partial: 'Pjesërisht',
    paid: 'Paguar',
    refunded: 'Rimbursuar',
    
    // Guest management
    guestName: 'Emri i Mysafirit',
    email: 'Email',
    phone: 'Telefoni',
    country: 'Vendi',
    dietaryRequirements: 'Kërkesat Ushqimore',
    notes: 'Shënime',
    vip: 'VIP',
    stayHistory: 'Historia e Qëndrimeve',
    
    // Booking management
    checkIn: 'Regjistrimi',
    checkOut: 'Çregjistrimi',
    adults: 'Të Rritur',
    children: 'Fëmijë',
    totalPrice: 'Çmimi Total',
    paymentStatus: 'Statusi i Pagesës',
    halfBoard: 'Gjysmë Pension',
    fullBoard: 'Pension i Plotë',
    
    // Activities
    trekLevel: 'Niveli i Ecjes',
    beginner: 'Fillestar',
    intermediate: 'Mesatar',
    advanced: 'Avancuar',
    participants: 'Pjesëmarrës',
    maxParticipants: 'Max Pjesëmarrës',
    
    // Financial
    revenue: 'Të Ardhura',
    expenses: 'Shpenzime',
    profit: 'Fitim',
    payments: 'Pagesa',
    invoices: 'Fatura',
    
    // Common actions
    save: 'Ruaj',
    cancel: 'Anulo',
    edit: 'Ndrysho',
    delete: 'Fshi',
    add: 'Shto',
    view: 'Shiko',
    search: 'Kërko',
    filter: 'Filtro',
    export: 'Eksporto',
    
    // Auth
    signIn: 'Identifikohu',
    signUp: 'Regjistrohu',
    password: 'Fjalëkalimi',
    confirmPassword: 'Konfirmo Fjalëkalimin',
    fullName: 'Emri i Plotë',
    welcomeBack: 'Mirësevjen',
    enterCredentials: 'Shkruani kredencialet tuaja për të hyrë në sistem',
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

export function t(key: TranslationKey, lang: Language = 'en'): string {
  return translations[lang][key] || translations.en[key] || key;
}
