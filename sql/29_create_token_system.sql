-- Migration 29: Create Token System
-- This migration adds token balance tracking and transaction history.

-- 1. Add token_balance to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS token_balance INTEGER DEFAULT 0 NOT NULL;

-- 2. Create token_transactions table
CREATE TABLE IF NOT EXISTS public.token_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL, -- positive for purchase/reward, negative for spend
    transaction_type TEXT NOT NULL, -- 'purchase', 'spend', 'reward', 'refund'
    description TEXT, -- e.g., 'Unlocked photo', 'Purchased 500 Tokens'
    metadata JSONB DEFAULT '{}'::jsonb, -- Store related IDs (e.g., message_id)
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Enable RLS
ALTER TABLE public.token_transactions ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies
CREATE POLICY "Users can view their own transactions" 
ON public.token_transactions 
FOR SELECT 
USING (auth.uid() = user_id);

-- 5. Helper Function to Spend Tokens
CREATE OR REPLACE FUNCTION public.spend_tokens(
    p_user_id UUID, 
    p_amount INTEGER, 
    p_description TEXT,
    p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_current_balance INTEGER;
BEGIN
    -- Get current balance
    SELECT token_balance INTO v_current_balance 
    FROM public.profiles 
    WHERE user_id = p_user_id;

    -- Check if enough tokens
    IF v_current_balance < p_amount THEN
        RETURN jsonb_build_object('success', false, 'error', 'Insufficient tokens');
    END IF;

    -- Deduct tokens
    UPDATE public.profiles 
    SET token_balance = token_balance - p_amount 
    WHERE user_id = p_user_id;

    -- Log transaction
    INSERT INTO public.token_transactions (user_id, amount, transaction_type, description, metadata)
    VALUES (p_user_id, -p_amount, 'spend', p_description, p_metadata);

    RETURN jsonb_build_object('success', true, 'new_balance', v_current_balance - p_amount);
END;
$$;

-- 5. Helper Function to Add Tokens (Purchases)
CREATE OR REPLACE FUNCTION public.add_tokens(
    p_user_id UUID, 
    p_amount INTEGER, 
    p_description TEXT,
    p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Add tokens
    UPDATE public.profiles 
    SET token_balance = token_balance + p_amount 
    WHERE user_id = p_user_id;

    -- Log transaction
    INSERT INTO public.token_transactions (user_id, amount, transaction_type, description, metadata)
    VALUES (p_user_id, p_amount, 'purchase', p_description, p_metadata);

    RETURN jsonb_build_object('success', true);
END;
$$;
