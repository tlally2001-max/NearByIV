-- Public business listing fields required by the existing NearByIV directory.
-- Keep the original restrictive row policy; never permit any public writes.
-- No provider records are changed. Private emails, internal scores and unused fields stay denied.
GRANT SELECT (slug, city_slug, provider_slug, seo_url_path, website, phone, address,
  postal_code, hero_image, treatments, is_confirmed_mobile, service_areas,
  personalized_bio, menu_highlights, working_hours, medical_staff_type,
  last_verified_at, verification_source)
ON public.providers TO anon;
