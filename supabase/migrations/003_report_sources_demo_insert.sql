-- AGRINEXT Phase 2 RLS Addition
-- Allows authenticated users to save ONLY clearly-labelled demo placeholder
-- report_sources rows (is_demo_reference = true, no URL, no publication date)
-- linked to their own crop_queries while live AI/research is not yet enabled.
-- Users CANNOT insert fabricated live/verified citations or external URLs.

drop policy if exists "Users insert demo sources for own queries" on public.report_sources;
create policy "Users insert demo sources for own queries"
  on public.report_sources for insert
  to authenticated
  with check (
    is_demo_reference = true
    and original_url is null
    and published_date is null
    and exists (
      select 1 from public.crop_queries cq
      where cq.id = report_sources.query_id
        and cq.user_id = auth.uid()
    )
  );
