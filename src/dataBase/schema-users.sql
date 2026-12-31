-- 1. TIPOS ENUMERADOS (Roles y Estados)
CREATE TYPE user_role AS ENUM ('public', 'musician', 'admin');
CREATE TYPE profile_type AS ENUM ('solo', 'band');
CREATE TYPE account_status AS ENUM ('pending', 'approved', 'suspended');


--2. TABLA DE USUARIOS PÚBLICOS
CREATE TABLE public.users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    avatar_url TEXT,
    role user_role DEFAULT 'public' NOT NULL,
    status account_status DEFAULT 'approved' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);


--3. TABLA DE PERFILES ARTÍSTICOS (Músico o Grupo)
CREATE TABLE public.profiles(
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    artist_name VARCHAR(100) NOT NULL,
    type profile_type DEFAULT 'solo' NOT NULL,
    genre VARCHAR(100) NOT NULL,
    zone VARCHAR(50) NOT NULL, -- Bizkaia, Gipuzkoa, Araba
    bio TEXT,
    members_list TEXT,
    youtube_url TEXT,
    spotify_url TEXT,
    instagram_url TEXT,
    contact_info TEXT,
    copyright_accepted BOOLEAN DEFAULT FALSE NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() 
);


--4. TABLA DE LIKES
CREATE TABLE public.profile_likes (
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, profile_id)
);


--5. TABLA DE MENSAJES INTERNOS
CREATE TABLE public.messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    sender_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    receiver_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);


--6. TABLA DE PORTIFOLIO MULTIMEDIA
CREATE TABLE public.portfolio_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    media_url TEXT NOT NULL,
    media_type VARCHAR(20) NOT NULL, -- 'image', 'audio', 'video'
    title VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);