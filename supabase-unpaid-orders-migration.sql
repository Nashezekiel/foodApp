-- Add support for orders placed without online payment.
-- Existing payment orders and their statuses remain unchanged.
alter table public.orders
  drop constraint if exists orders_status_check;

alter table public.orders
  add constraint orders_status_check
  check (status in (
    'pending_payment', 'pending_confirmation', 'payment_under_review', 'payment_confirmed',
    'preparing', 'assigned_to_rider', 'out_for_delivery', 'delivered', 'cancelled'
  ));

alter table public.orders
  drop constraint if exists orders_payment_method_check;

alter table public.orders
  add constraint orders_payment_method_check
  check (payment_method in ('unpaid', 'paystack', 'bank_transfer'));

alter table public.orders
  alter column status set default 'pending_confirmation',
  alter column payment_method set default 'unpaid';
