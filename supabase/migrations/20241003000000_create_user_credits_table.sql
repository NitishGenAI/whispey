-- Migration to create the user_credits table

CREATE TABLE public.user_credits (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    credit_balance NUMERIC DEFAULT 2,
    lemonsqueezy_customer_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT fk_user
        FOREIGN KEY(user_id)
        REFERENCES public.pype_voice_users(clerk_id)
        ON DELETE CASCADE
);

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at on row modification
CREATE TRIGGER update_user_credits_updated_at
BEFORE UPDATE ON public.user_credits
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS for the new table
ALTER TABLE public.user_credits ENABLE ROW LEVEL SECURITY;

-- RLS policy to allow users to see their own credit balance
CREATE POLICY "Allow users to see their own credits"
ON public.user_credits
FOR SELECT
USING (auth.uid()::text = user_id);

-- RLS policy to allow server-side operations to manage credits
-- This assumes you have a service role key for backend operations
CREATE POLICY "Allow service role to manage credits"
ON public.user_credits
FOR ALL
USING (true)
WITH CHECK (true);