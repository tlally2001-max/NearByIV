-- NearByIV database pilot: live schema reviewed 2026-12-17.
-- Apply ONLY to a new, isolated Amplify backend, never the Supabase production DB.
CREATE TABLE public.providers (
    "id" uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    "business_name" text NOT NULL,
    "City" text,
    "State" text,
    "website" text,
    "rating" double precision,
    "reviews" integer,
    "hero_image" text,
    "treatments" text,
    "is_confirmed_mobile" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT now(),
    "slug" text,
    "service_areas" text,
    "phone" text,
    "city_slug" text,
    "provider_slug" text,
    "seo_url_path" text,
    "contact_email" text,
    "offers_glp1" boolean DEFAULT false,
    "offers_peptides" boolean DEFAULT false,
    "offers_nad" boolean DEFAULT false,
    "confidence_score" numeric,
    "website_url" text,
    "address" text,
    "latitude" double precision,
    "longitude" double precision,
    "working_hours" text,
    "booking_appointment_link" text,
    "postal_code" text,
    "personalized_bio" text,
    "booking_url" text,
    "menu_highlights" jsonb,
    "primary_pillar" text,
    "medical_staff_type" text,
    "verification_status" text,
    "last_verified_at" timestamp with time zone,
    "verification_source" text
);
CREATE INDEX idx_providers_confirmed ON public.providers (is_confirmed_mobile);
CREATE INDEX idx_providers_city ON public.providers ("City");
CREATE INDEX idx_city_provider_slug ON public.providers (city_slug, provider_slug);
COMMENT ON COLUMN public.providers.verification_status IS 'Directory review label: listed, reviewed, mobile_confirmed, disputed, or hidden.';
COMMENT ON COLUMN public.providers.last_verified_at IS 'Most recent date the directory evidence for this listing was reviewed.';
COMMENT ON COLUMN public.providers.verification_source IS 'Plain-language attribution for the evidence used during directory review.';

-- Preserve the existing anonymous read-only model; never grant mutations.
-- Hidden/disputed records are excluded from the pilot API in case they are added later.
ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.providers FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, business_name, "City", "State", rating, reviews, verification_status) ON public.providers TO anon;
CREATE POLICY "Pilot public read access" ON public.providers
  FOR SELECT TO anon USING (
    verification_status IS DISTINCT FROM 'hidden'
    AND verification_status IS DISTINCT FROM 'disputed'
  );

CREATE FUNCTION public.get_state_counts()
RETURNS TABLE(state text, count bigint)
LANGUAGE sql STABLE SECURITY INVOKER
SET search_path TO public, pg_temp
AS $function$
    SELECT "State", COUNT(*) AS count FROM public.providers GROUP BY "State";
$function$;
REVOKE ALL ON FUNCTION public.get_state_counts() FROM PUBLIC, authenticated;
GRANT EXECUTE ON FUNCTION public.get_state_counts() TO anon;

