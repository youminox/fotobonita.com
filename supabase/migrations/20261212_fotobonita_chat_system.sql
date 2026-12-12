-- Migration: fotobonita_chat_system
-- Aplicada en Supabase ehwjvuhbimqakvzqbvvg el 2026-12-12
CREATE TABLE IF NOT EXISTS public.fotobonita_chat_config (
  id text PRIMARY KEY DEFAULT 'default',
  is_enabled boolean NOT NULL DEFAULT true,
  ai_model text NOT NULL DEFAULT 'gpt-4o-mini',
  temperature numeric NOT NULL DEFAULT 0.35,
  max_messages_per_session integer NOT NULL DEFAULT 30,
  daily_budget_usd numeric NOT NULL DEFAULT 5.0,
  welcome_message text NOT NULL DEFAULT '¡Hola! Soy el asistente de FotoBonita. Te ayudo a elegir cámara instantánea Instax o Polaroid, impresora portátil para tu celular, saber qué cartucho es compatible y resolver fallos de impresión. ¿En qué te ayudo hoy?',
  custom_instructions text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);
