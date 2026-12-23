-- Least-privilege permissions required by the authenticated create-order Edge Function.
-- The function checks only the signed-in customer's blocked flag and inserts a new order.
GRANT SELECT (user_id, is_blocked) ON TABLE public.customer_profiles TO service_role;

GRANT INSERT (
  public_reference,
  tracking_code,
  order_type,
  status,
  customer_user_id,
  customer_email,
  customer_name,
  customer_phone,
  item_summary,
  amount,
  order_details
) ON TABLE public.shop_orders TO service_role;

GRANT SELECT (
  id,
  public_reference,
  tracking_code,
  order_type,
  status,
  created_at
) ON TABLE public.shop_orders TO service_role;
