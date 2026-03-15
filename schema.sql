CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ══════════════════════════════════════
-- 1. PROFILES (Adapted for Clerk IDs)
-- ══════════════════════════════════════
-- Clerk uses string IDs (e.g., 'user_2xyz...'), so we use TEXT instead of UUID.
-- We do NOT reference `auth.users` because Clerk handles auth externally.
CREATE TABLE public.profiles (
  id               TEXT PRIMARY KEY,
  full_name        VARCHAR(100),
  username         VARCHAR(50) UNIQUE,
  email            VARCHAR(255),
  avatar_url       TEXT,
  bio              TEXT,
  city             TEXT,
  phone            VARCHAR(20),
  interests        TEXT[]  DEFAULT '{}',
  is_verified      BOOLEAN DEFAULT false,
  followers_count  INT     DEFAULT 0,
  following_count  INT     DEFAULT 0,
  events_hosted    INT     DEFAULT 0,
  events_joined    INT     DEFAULT 0,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════
-- 2. CATEGORIES
-- ══════════════════════════════════════
CREATE TABLE public.categories (
  id         UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name       VARCHAR(50) UNIQUE NOT NULL,
  emoji      VARCHAR(10),
  color      VARCHAR(20),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.categories (name, emoji, color) VALUES
  ('Music',      '🎵', '#FF6B00'),
  ('Nightlife',  '🎉', '#E91E8C'),
  ('Outdoor',    '🏕️', '#1DB954'),
  ('Sports',     '🏃', '#2196F3'),
  ('Arts',       '🎨', '#9C27B0'),
  ('Shows',      '🎭', '#FF9800'),
  ('Networking', '🤝', '#00BCD4'),
  ('Food',       '🍔', '#FF5722'),
  ('Travel',     '✈️', '#607D8B'),
  ('Education',  '📚', '#795548')
ON CONFLICT (name) DO NOTHING;

-- ══════════════════════════════════════
-- 3. EVENTS
-- ══════════════════════════════════════
CREATE TABLE public.events (
  id               UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  host_id          TEXT REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title            VARCHAR(150) NOT NULL,
  description      TEXT,
  category_id      UUID REFERENCES public.categories(id),
  category_name    VARCHAR(50),
  cover_image      TEXT,
  date             DATE NOT NULL,
  time             TIME NOT NULL,
  end_time         TIME,
  location_name    VARCHAR(200),
  location_city    VARCHAR(100),
  location_address TEXT,
  latitude         FLOAT,
  longitude        FLOAT,
  price            INTEGER DEFAULT 0,
  is_free          BOOLEAN DEFAULT true,
  capacity         INTEGER DEFAULT 100,
  joined_count     INTEGER DEFAULT 0,
  is_trending      BOOLEAN DEFAULT false,
  is_featured      BOOLEAN DEFAULT false,
  is_active        BOOLEAN DEFAULT true,
  is_private       BOOLEAN DEFAULT false,
  tags             TEXT[]  DEFAULT '{}',
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════
-- 4. EVENT JOINS (Attendees)
-- ══════════════════════════════════════
CREATE TABLE public.event_joins (
  id        UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  event_id  UUID REFERENCES public.events(id)   ON DELETE CASCADE NOT NULL,
  user_id   TEXT REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status    TEXT DEFAULT 'going' CHECK (status IN ('going','maybe','not_going')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

-- ══════════════════════════════════════
-- 5. COMMENTS
-- ══════════════════════════════════════
CREATE TABLE public.comments (
  id         UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  event_id   UUID REFERENCES public.events(id)   ON DELETE CASCADE NOT NULL,
  user_id    TEXT REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  content    TEXT NOT NULL,
  parent_id  UUID REFERENCES public.comments(id) ON DELETE CASCADE,
  likes      INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════
-- 6. NOTIFICATIONS
-- ══════════════════════════════════════
CREATE TABLE public.notifications (
  id         UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id    TEXT REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  type       VARCHAR(50) NOT NULL,
  title      VARCHAR(150) NOT NULL,
  message    TEXT,
  data       JSONB DEFAULT '{}',
  is_read    BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════
-- 7. FOLLOWS
-- ══════════════════════════════════════
CREATE TABLE public.follows (
  id           UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  follower_id  TEXT REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  following_id TEXT REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(follower_id, following_id)
);

-- ══════════════════════════════════════
-- 8. SAVED EVENTS
-- ══════════════════════════════════════
CREATE TABLE public.saved_events (
  id       UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id  TEXT REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  event_id UUID REFERENCES public.events(id)   ON DELETE CASCADE NOT NULL,
  saved_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, event_id)
);

-- ══════════════════════════════════════
-- FUNCTIONS & TRIGGERS
-- ══════════════════════════════════════

-- ── 1. Auto-update joined_count + events_joined ──
CREATE OR REPLACE FUNCTION public.update_joined_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.events   SET joined_count  = joined_count + 1  WHERE id = NEW.event_id;
    UPDATE public.profiles SET events_joined = events_joined + 1 WHERE id = NEW.user_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.events   SET joined_count  = GREATEST(joined_count - 1, 0)  WHERE id = OLD.event_id;
    UPDATE public.profiles SET events_joined = GREATEST(events_joined - 1, 0) WHERE id = OLD.user_id;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_event_join
  AFTER INSERT OR DELETE ON public.event_joins
  FOR EACH ROW EXECUTE FUNCTION public.update_joined_count();

-- ── 2. Auto-notify host when someone joins ──
CREATE OR REPLACE FUNCTION public.notify_host_on_join()
RETURNS TRIGGER AS $$
DECLARE
  v_event   public.events%ROWTYPE;
  v_profile public.profiles%ROWTYPE;
BEGIN
  SELECT * INTO v_event   FROM public.events   WHERE id = NEW.event_id;
  SELECT * INTO v_profile FROM public.profiles WHERE id = NEW.user_id;

  -- Don't notify if host joins their own event
  IF v_event.host_id != NEW.user_id THEN
    INSERT INTO public.notifications (user_id, type, title, message, data)
    VALUES (
      v_event.host_id,
      'event_join',
      '🎉 Someone joined your event!',
      COALESCE(NULLIF(v_profile.full_name, ''), v_profile.username, 'Someone')
        || ' joined "' || v_event.title || '"',
      jsonb_build_object(
        'event_id',    NEW.event_id,
        'user_id',     NEW.user_id,
        'event_title', v_event.title,
        'avatar_url',  v_profile.avatar_url
      )
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_join_notify
  AFTER INSERT ON public.event_joins
  FOR EACH ROW EXECUTE FUNCTION public.notify_host_on_join();

-- ── 3. Auto-update follow counts ──
CREATE OR REPLACE FUNCTION public.update_follow_counts()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.profiles SET following_count = following_count + 1 WHERE id = NEW.follower_id;
    UPDATE public.profiles SET followers_count = followers_count + 1 WHERE id = NEW.following_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.profiles SET following_count = GREATEST(following_count - 1, 0) WHERE id = OLD.follower_id;
    UPDATE public.profiles SET followers_count = GREATEST(followers_count - 1, 0) WHERE id = OLD.following_id;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_follow_change
  AFTER INSERT OR DELETE ON public.follows
  FOR EACH ROW EXECUTE FUNCTION public.update_follow_counts();

-- ── 4. Auto-update events_hosted count ──
CREATE OR REPLACE FUNCTION public.update_events_hosted()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.profiles SET events_hosted = events_hosted + 1 WHERE id = NEW.host_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.profiles SET events_hosted = GREATEST(events_hosted - 1, 0) WHERE id = OLD.host_id;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_event_created
  AFTER INSERT OR DELETE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.update_events_hosted();

-- ── 5. updated_at auto-trigger ──
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_comment_updated_at
  BEFORE UPDATE ON public.comments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
