CREATE TABLE public.owner_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.owner_accounts ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.owner_accounts WHERE user_id = (select auth.uid()));
$$;
REVOKE EXECUTE ON FUNCTION public.is_owner() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_owner() TO authenticated;

CREATE OR REPLACE FUNCTION public.claim_owner_access()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  UPDATE public.owner_accounts
  SET user_id = (select auth.uid())
  WHERE lower(email) = lower((SELECT email FROM auth.users WHERE id = (select auth.uid())))
    AND (user_id IS NULL OR user_id = (select auth.uid()));
  RETURN public.is_owner();
END;
$$;
REVOKE EXECUTE ON FUNCTION public.claim_owner_access() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_owner_access() TO authenticated;

CREATE TABLE public.app_settings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  opening_balance NUMERIC(14,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'BRL',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.storefront_content (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  brand_name TEXT NOT NULL DEFAULT 'Ateliê 3D',
  store_status TEXT NOT NULL DEFAULT 'draft',
  tagline TEXT NOT NULL DEFAULT 'A história do seu pet nas coisas do seu dia a dia',
  intro_text TEXT NOT NULL DEFAULT 'Presentes e acessórios para a rotina de quem ama cães e gatos. Cada peça é impressa em 3D com o nome ou a cara do seu pet, e você aprova a prévia antes de imprimirmos.',
  production_time_text TEXT NOT NULL DEFAULT 'Prazo de produção: a definir',
  shipping_text TEXT NOT NULL DEFAULT 'Frete: a definir',
  care_text TEXT NOT NULL DEFAULT 'Cuidados e limites de uso serão informados após os testes de cada peça.',
  exchange_policy_text TEXT NOT NULL DEFAULT 'Política de troca em edição. O direito de arrependimento de 7 dias será detalhado antes da publicação, incluindo as regras aplicáveis a produtos personalizados.',
  privacy_policy_text TEXT NOT NULL DEFAULT 'Política de privacidade em edição. Fotos e nomes serão usados somente para personalização, com consentimento e prazo de retenção informado antes do envio.',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.storefront_content ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.catalog_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  collection TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'product',
  status TEXT NOT NULL DEFAULT 'idea',
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.catalog_templates ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  template_id TEXT REFERENCES public.catalog_templates(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  collection TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'product',
  status TEXT NOT NULL DEFAULT 'idea',
  product_type TEXT NOT NULL DEFAULT 'printed_3d',
  image_url TEXT,
  material TEXT,
  color TEXT,
  filament_grams NUMERIC(12,3),
  print_minutes INTEGER,
  piece_count INTEGER,
  manual_minutes INTEGER,
  component_notes TEXT,
  material_cost NUMERIC(14,2),
  finishing_cost NUMERIC(14,2),
  packaging_cost NUMERIC(14,2),
  other_cost NUMERIC(14,2),
  measured_cost NUMERIC(14,2),
  sale_price NUMERIC(14,2),
  individual_price NUMERIC(14,2),
  variations JSONB NOT NULL DEFAULT '[]'::jsonb,
  personalization_fields JSONB NOT NULL DEFAULT '[]'::jsonb,
  dimensions TEXT,
  production_time TEXT,
  usage_limits TEXT,
  safety_notes TEXT,
  pending_tests TEXT,
  kit_contents JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE INDEX products_user_updated_idx ON public.products(user_id, updated_at DESC);
CREATE INDEX products_public_status_idx ON public.products(status, collection);

CREATE VIEW public.public_products WITH (security_invoker = true) AS
SELECT id, user_id, name, description, collection, category, kind, image_url, color, variations, personalization_fields, dimensions, production_time, usage_limits, sale_price, individual_price, kit_contents
FROM public.products
WHERE status = 'published';
GRANT SELECT ON public.public_products TO anon, authenticated;

CREATE TABLE public.financial_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  entry_date DATE NOT NULL DEFAULT current_date,
  entry_type TEXT NOT NULL,
  category TEXT NOT NULL,
  amount NUMERIC(14,2) NOT NULL,
  channel TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.financial_entries ENABLE ROW LEVEL SECURITY;
CREATE INDEX financial_entries_user_date_idx ON public.financial_entries(user_id, entry_date DESC);

CREATE TABLE public.inventory_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  material_type TEXT,
  color TEXT,
  manufacturer TEXT,
  unit TEXT NOT NULL DEFAULT 'un',
  quantity_purchased NUMERIC(14,3) NOT NULL DEFAULT 0,
  quantity_remaining NUMERIC(14,3) NOT NULL DEFAULT 0,
  minimum_quantity NUMERIC(14,3),
  total_cost NUMERIC(14,2),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
CREATE INDEX inventory_items_user_updated_idx ON public.inventory_items(user_id, updated_at DESC);

CREATE TABLE public.inventory_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES public.inventory_items(id) ON DELETE CASCADE,
  movement_type TEXT NOT NULL,
  quantity NUMERIC(14,3) NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;
CREATE INDEX inventory_movements_item_date_idx ON public.inventory_movements(item_id, created_at DESC);
CREATE INDEX inventory_movements_user_date_idx ON public.inventory_movements(user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.apply_inventory_movement()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  delta NUMERIC(14,3);
  next_quantity NUMERIC(14,3);
BEGIN
  IF NEW.movement_type = 'entry' THEN delta := abs(NEW.quantity);
  ELSIF NEW.movement_type IN ('consumption', 'loss') THEN delta := -abs(NEW.quantity);
  ELSIF NEW.movement_type = 'adjustment' THEN delta := NEW.quantity;
  ELSE RAISE EXCEPTION 'Tipo de movimentação inválido';
  END IF;
  UPDATE public.inventory_items
  SET quantity_remaining = quantity_remaining + delta, updated_at = now()
  WHERE id = NEW.item_id AND user_id = NEW.user_id
  RETURNING quantity_remaining INTO next_quantity;
  IF NOT FOUND THEN RAISE EXCEPTION 'Item de estoque não encontrado'; END IF;
  IF next_quantity < 0 THEN RAISE EXCEPTION 'Estoque insuficiente'; END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER inventory_movement_apply
AFTER INSERT ON public.inventory_movements
FOR EACH ROW EXECUTE FUNCTION public.apply_inventory_movement();

CREATE TABLE public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  contact TEXT,
  origin TEXT,
  notes TEXT,
  consent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
CREATE INDEX clients_user_updated_idx ON public.clients(user_id, updated_at DESC);

CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  order_number TEXT NOT NULL,
  order_date DATE NOT NULL DEFAULT current_date,
  channel TEXT NOT NULL,
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'awaiting_proof',
  total_amount NUMERIC(14,2),
  marketplace_fee_percentage NUMERIC(7,4),
  marketplace_fee_amount NUMERIC(14,2),
  personalization JSONB NOT NULL DEFAULT '{}'::jsonb,
  proof_status TEXT NOT NULL DEFAULT 'pending',
  free_revision_used BOOLEAN NOT NULL DEFAULT false,
  photo_consent BOOLEAN NOT NULL DEFAULT false,
  photo_retention_until DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE INDEX orders_user_date_idx ON public.orders(user_id, order_date DESC);
CREATE INDEX orders_client_idx ON public.orders(client_id);

CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price NUMERIC(14,2),
  personalization JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE INDEX order_items_order_idx ON public.order_items(order_id);
CREATE INDEX order_items_product_idx ON public.order_items(product_id);

CREATE TABLE public.goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  target_amount NUMERIC(14,2) NOT NULL,
  current_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
  start_date DATE NOT NULL DEFAULT current_date,
  target_date DATE NOT NULL,
  goal_type TEXT NOT NULL DEFAULT 'cash_saved',
  currency TEXT NOT NULL DEFAULT 'BRL',
  status TEXT NOT NULL DEFAULT 'draft',
  confirmed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
CREATE INDEX goals_user_updated_idx ON public.goals(user_id, updated_at DESC);

CREATE TABLE public.order_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  contact TEXT NOT NULL,
  collection TEXT NOT NULL,
  product_name TEXT NOT NULL,
  personalization_level TEXT NOT NULL,
  first_name TEXT NOT NULL,
  color_choice TEXT,
  photo_path TEXT,
  photo_consent BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.order_requests ENABLE ROW LEVEL SECURITY;
CREATE INDEX order_requests_created_idx ON public.order_requests(created_at DESC);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;
CREATE TRIGGER profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER settings_updated BEFORE UPDATE ON public.app_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER storefront_updated BEFORE UPDATE ON public.storefront_content FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER products_updated BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER finances_updated BEFORE UPDATE ON public.financial_entries FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER inventory_updated BEFORE UPDATE ON public.inventory_items FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER clients_updated BEFORE UPDATE ON public.clients FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER orders_updated BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER goals_updated BEFORE UPDATE ON public.goals FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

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
  IF public.is_owner() THEN
    INSERT INTO public.goals (user_id, description, target_amount, target_date, goal_type, status, confirmed)
    VALUES (NEW.id, 'Guardar R$ 100.000 em caixa até dezembro de 2027', 100000, '2027-12-31', 'cash_saved', 'draft', false);
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE POLICY profiles_owner_all ON public.profiles FOR ALL TO authenticated USING (id = (select auth.uid()) AND public.is_owner()) WITH CHECK (id = (select auth.uid()) AND public.is_owner());
CREATE POLICY settings_owner_all ON public.app_settings FOR ALL TO authenticated USING (user_id = (select auth.uid()) AND public.is_owner()) WITH CHECK (user_id = (select auth.uid()) AND public.is_owner());
CREATE POLICY storefront_owner_all ON public.storefront_content FOR ALL TO authenticated USING (user_id = (select auth.uid()) AND public.is_owner()) WITH CHECK (user_id = (select auth.uid()) AND public.is_owner());
CREATE POLICY storefront_public_read ON public.storefront_content FOR SELECT TO anon USING (store_status = 'published');
CREATE POLICY templates_owner_read ON public.catalog_templates FOR SELECT TO authenticated USING (public.is_owner());
CREATE POLICY products_owner_all ON public.products FOR ALL TO authenticated USING (user_id = (select auth.uid()) AND public.is_owner()) WITH CHECK (user_id = (select auth.uid()) AND public.is_owner());
CREATE POLICY products_public_read ON public.products FOR SELECT TO anon USING (status = 'published');
CREATE POLICY finances_owner_all ON public.financial_entries FOR ALL TO authenticated USING (user_id = (select auth.uid()) AND public.is_owner()) WITH CHECK (user_id = (select auth.uid()) AND public.is_owner());
CREATE POLICY inventory_owner_all ON public.inventory_items FOR ALL TO authenticated USING (user_id = (select auth.uid()) AND public.is_owner()) WITH CHECK (user_id = (select auth.uid()) AND public.is_owner());
CREATE POLICY movements_owner_all ON public.inventory_movements FOR ALL TO authenticated USING (user_id = (select auth.uid()) AND public.is_owner()) WITH CHECK (user_id = (select auth.uid()) AND public.is_owner());
CREATE POLICY clients_owner_all ON public.clients FOR ALL TO authenticated USING (user_id = (select auth.uid()) AND public.is_owner()) WITH CHECK (user_id = (select auth.uid()) AND public.is_owner());
CREATE POLICY orders_owner_all ON public.orders FOR ALL TO authenticated USING (user_id = (select auth.uid()) AND public.is_owner()) WITH CHECK (user_id = (select auth.uid()) AND public.is_owner());
CREATE POLICY order_items_owner_all ON public.order_items FOR ALL TO authenticated USING (user_id = (select auth.uid()) AND public.is_owner()) WITH CHECK (user_id = (select auth.uid()) AND public.is_owner());
CREATE POLICY goals_owner_all ON public.goals FOR ALL TO authenticated USING (user_id = (select auth.uid()) AND public.is_owner()) WITH CHECK (user_id = (select auth.uid()) AND public.is_owner());
CREATE POLICY requests_owner_read ON public.order_requests FOR SELECT TO authenticated USING (public.is_owner());
CREATE POLICY requests_owner_update ON public.order_requests FOR UPDATE TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());

CREATE POLICY owner_photo_files ON storage.objects FOR ALL TO authenticated USING (bucket_id = 'pet-photos' AND public.is_owner()) WITH CHECK (bucket_id = 'pet-photos' AND public.is_owner());
CREATE POLICY anonymous_photo_upload ON storage.objects FOR INSERT TO anon WITH CHECK (bucket_id = 'pet-photos' AND (storage.foldername(name))[1] = 'uploads');

INSERT INTO public.catalog_templates (id, name, description, collection, kind, content) VALUES
('pet-suporte-guias', 'Suporte de parede para guias e peitorais', 'Ideia para organizar acessórios de passeio. Não anunciar para sustentar o peso de animais ou crianças.', 'PETS', 'product', '{"category":"Passeio","product_type":"printed_3d","image_key":"hero","usage_limits":"Somente organização de acessórios leves; capacidade e fixação dependem de testes.","pending_tests":"Testar encaixe, fixação, carga e segurança antes de publicar."}'),
('pet-dispenser', 'Dispenser de saquinhos', 'Dispenser impresso em 3D para organizar saquinhos durante o passeio.', 'PETS', 'product', '{"category":"Passeio","product_type":"printed_3d","image_key":"kit_pet","pending_tests":"Validar encaixe do rolo, mosquetão e durabilidade."}'),
('pet-marcador-rotina', 'Marcador deslizante de rotina de alimentação', 'Marcador para acompanhar a rotina de alimentação do pet.', 'PETS', 'product', '{"category":"Decoração","product_type":"printed_3d","image_key":"hero","pending_tests":"Validar deslizamento, leitura e fixação."}'),
('pet-chaveiro', 'Chaveiro personalizado', 'Chaveiro impresso em 3D com personalização do pet.', 'PETS', 'product', '{"category":"Memórias","product_type":"printed_3d","image_key":"kit_pet","pending_tests":"Validar argola, espessura e acabamento."}'),
('pet-placa', 'Placa personalizada', 'Placa decorativa impressa em 3D com nome ou retrato do pet.', 'PETS', 'product', '{"category":"Memórias","product_type":"printed_3d","image_key":"hero","pending_tests":"Definir medidas, uso e fixação após protótipo."}'),
('pet-porta-retrato', 'Porta-retrato personalizado', 'Porta-retrato de mesa impresso em 3D para guardar uma memória do pet.', 'PETS', 'product', '{"category":"Memórias","product_type":"printed_3d","image_key":"kit_pet","pending_tests":"Validar encaixe da foto, estabilidade e medidas."}'),
('escolar-mochila', 'Identificador de mochila', 'Identificador impresso em 3D com o primeiro nome.', 'VOLTA ÀS AULAS', 'product', '{"category":"Mochila e lancheira","product_type":"printed_3d","image_key":"escolar","pending_tests":"Validar tamanho, argola e resistência."}'),
('escolar-lancheira', 'Identificador de lancheira', 'Identificador impresso em 3D com o primeiro nome.', 'VOLTA ÀS AULAS', 'product', '{"category":"Mochila e lancheira","product_type":"printed_3d","image_key":"escolar","pending_tests":"Validar tamanho, argola e resistência."}'),
('escolar-mala', 'Identificador de mala', 'Identificador impresso em 3D com o primeiro nome.', 'VOLTA ÀS AULAS', 'product', '{"category":"Mochila e lancheira","product_type":"printed_3d","image_key":"escolar","pending_tests":"Validar tamanho, argola e resistência."}'),
('escolar-garrafinha', 'Identificador de garrafinha', 'Identificador que abraça ou pendura na garrafinha, com o primeiro nome.', 'VOLTA ÀS AULAS', 'product', '{"category":"Mochila e lancheira","product_type":"printed_3d","image_key":"escolar","pending_tests":"Validar medidas e encaixe em modelos de garrafa."}'),
('escolar-lapis', 'Nome para lápis', 'Peça impressa em 3D que encaixa no lápis com o primeiro nome.', 'VOLTA ÀS AULAS', 'product', '{"category":"Mesa e escritório","product_type":"printed_3d","image_key":"escolar","pending_tests":"Validar encaixe, tamanho e segurança para a faixa etária."}'),
('escolar-plaquinha', 'Plaquinha de mesa', 'Plaquinha de mesa impressa em 3D com o primeiro nome.', 'VOLTA ÀS AULAS', 'product', '{"category":"Mesa e escritório","product_type":"printed_3d","image_key":"escolar","pending_tests":"Validar estabilidade, medidas e acabamento."}'),
('escolar-organizador', 'Organizador de mesa', 'Organizador impresso em 3D para lápis e itens de mesa.', 'VOLTA ÀS AULAS', 'product', '{"category":"Mesa e escritório","product_type":"printed_3d","image_key":"escolar","pending_tests":"Validar estabilidade, medidas e acabamento."}'),
('kit-passeio', 'Passeio Organizado', 'Rascunho de kit com dispenser de saquinhos e suporte de parede para guias e peitorais.', 'PETS', 'kit', '{"category":"Kits","image_key":"kit_pet","kit_contents":["Dispenser de saquinhos","Suporte de parede para guias e peitorais"]}'),
('kit-rotina', 'Rotina em Casa', 'Rascunho de kit com marcador deslizante de rotina de alimentação.', 'PETS', 'kit', '{"category":"Kits","image_key":"hero","kit_contents":["Marcador deslizante de rotina de alimentação"]}'),
('kit-memorias', 'Memórias do Pet', 'Rascunho de kit com chaveiro ou placa personalizada e porta-retrato.', 'PETS', 'kit', '{"category":"Kits","image_key":"kit_pet","kit_contents":["Chaveiro ou placa personalizada","Porta-retrato"]}'),
('kit-mochila-lancheira', 'Mochila e Lancheira', 'Rascunho de kit com dois identificadores personalizados de tamanhos diferentes.', 'VOLTA ÀS AULAS', 'kit', '{"category":"Kits","image_key":"escolar","kit_contents":["Identificador de mochila","Identificador de lancheira"]}'),
('kit-mesa-nome', 'Mesa com Nome', 'Rascunho de kit com plaquinha de mesa e organizador de mesa.', 'VOLTA ÀS AULAS', 'kit', '{"category":"Kits","image_key":"escolar","kit_contents":["Plaquinha de mesa","Organizador de mesa"]}');