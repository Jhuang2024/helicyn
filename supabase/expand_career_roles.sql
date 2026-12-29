-- Apply in the Helicyn Supabase project after its existing application migrations.
-- This script preserves existing applications, ownership RLS and review-field grants.
-- Existing officer IDs remain valid for historic applications, but are not listed in Careers.
begin;

alter table public.job_applications
  drop constraint if exists job_applications_role_check,
  drop constraint if exists job_applications_eligibility,
  drop constraint if exists job_applications_location_eligibility,
  alter column is_berkeley_student drop not null,
  alter column is_berkeley_student drop default,
  alter column is_sf_based drop not null,
  alter column is_sf_based drop default;

alter table public.job_applications
  add constraint job_applications_role_check check (role in ('cto', 'coo', 'cmo', 'cfo', 'software_engineer', 'backend_engineer', 'frontend_engineer', 'infrastructure_engineer', 'devops_sre', 'qa_engineer', 'ml_engineer', 'data_engineer', 'data_scientist', 'applied_research_engineer', 'optimization_engineer', 'data_center_systems_engineer', 'power_energy_analyst', 'thermal_systems_engineer', 'product_manager', 'product_designer', 'technical_writer', 'business_development', 'partnerships', 'sales_development', 'growth_marketing', 'communications', 'market_research', 'operations', 'finance_analyst', 'strategy_analyst', 'people_operations', 'general_application'));

comment on table public.job_applications is
  'Career applications across Helicyn teams; open to applicants worldwide, without a university affiliation or location requirement. One application per role per user.';
comment on column public.job_applications.is_berkeley_student is
  'Legacy field retained for historical applications. New applicants do not disclose university affiliation.';

comment on column public.job_applications.is_sf_based is
  'Legacy field retained for historical applications. New applicants may optionally provide location in answers JSON.';

commit;
