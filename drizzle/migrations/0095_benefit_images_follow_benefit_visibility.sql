DROP POLICY IF EXISTS "Authenticated can read benefit images" ON public.benefit_images;
CREATE POLICY "Authenticated can read images of visible benefits"
ON public.benefit_images FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'admin')
  OR EXISTS (SELECT 1 FROM public.member_benefits mb WHERE mb.id = benefit_images.benefit_id AND mb.active = true)
);