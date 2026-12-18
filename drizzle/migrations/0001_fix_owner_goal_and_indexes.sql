CREATE INDEX products_template_idx ON public.products(template_id);
CREATE INDEX order_items_user_idx ON public.order_items(user_id);
CREATE INDEX order_requests_product_idx ON public.order_requests(product_id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name) VALUES (NEW.id, split_part(NEW.email, '@', 1));
  INSERT INTO public.app_settings (user_id) VALUES (NEW.id);
  INSERT INTO public.storefront_content (user_id) VALUES (NEW.id);
  UPDATE public.owner_accounts SET user_id = NEW.id
  WHERE lower(email) = lower(NEW.email) AND (user_id IS NULL OR user_id = NEW.id);
  IF EXISTS (SELECT 1 FROM public.owner_accounts WHERE user_id = NEW.id) THEN
    INSERT INTO public.goals (user_id, description, target_amount, target_date, goal_type, status, confirmed)
    VALUES (NEW.id, 'Guardar R$ 100.000 em caixa até dezembro de 2027', 100000, '2027-12-31', 'cash_saved', 'draft', false);
  END IF;
  RETURN NEW;
END;
$$;