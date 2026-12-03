-- Accountability Partners Feature
-- Allows users to pair up and share selected habits with each other

-- Partnerships table (bidirectional relationship)
CREATE TABLE IF NOT EXISTS public.accountability_partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  partner_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  invitation_id UUID, -- reference to the invitation that created this
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, partner_user_id)
);

-- Invitations table (unique tokens for invite links)
CREATE TABLE IF NOT EXISTS public.partner_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inviter_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '7 days'),
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Shared habits (which habits are visible to which partners)
CREATE TABLE IF NOT EXISTS public.shared_habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partnership_id UUID NOT NULL REFERENCES public.accountability_partners(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(partnership_id, user_id, habit_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_partners_user ON public.accountability_partners(user_id);
CREATE INDEX IF NOT EXISTS idx_partners_partner ON public.accountability_partners(partner_user_id);
CREATE INDEX IF NOT EXISTS idx_partners_status ON public.accountability_partners(status);
CREATE INDEX IF NOT EXISTS idx_invitations_token ON public.partner_invitations(token);
CREATE INDEX IF NOT EXISTS idx_invitations_inviter ON public.partner_invitations(inviter_user_id);
CREATE INDEX IF NOT EXISTS idx_shared_habits_partnership ON public.shared_habits(partnership_id);
CREATE INDEX IF NOT EXISTS idx_shared_habits_user ON public.shared_habits(user_id);

-- RLS Policies

-- Accountability Partners: Users can see partnerships where they are either user
ALTER TABLE public.accountability_partners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own partnerships"
  ON public.accountability_partners FOR SELECT
  USING (auth.uid() = user_id OR auth.uid() = partner_user_id);

CREATE POLICY "Users can create partnerships"
  ON public.accountability_partners FOR INSERT
  WITH CHECK (auth.uid() = user_id OR auth.uid() = partner_user_id);

CREATE POLICY "Users can update their own partnerships"
  ON public.accountability_partners FOR UPDATE
  USING (auth.uid() = user_id OR auth.uid() = partner_user_id);

-- Invitations: Only inviter can see/manage their invitations
ALTER TABLE public.partner_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own invitations"
  ON public.partner_invitations FOR SELECT
  USING (auth.uid() = inviter_user_id);

CREATE POLICY "Users can create invitations"
  ON public.partner_invitations FOR INSERT
  WITH CHECK (auth.uid() = inviter_user_id);

CREATE POLICY "Anyone can view invitation by token"
  ON public.partner_invitations FOR SELECT
  USING (true); -- Needed for accepting invitations

-- Shared Habits: Users can see shared habits for their partnerships
ALTER TABLE public.shared_habits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view shared habits in their partnerships"
  ON public.shared_habits FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.accountability_partners 
      WHERE id = partnership_id 
      AND (user_id = auth.uid() OR partner_user_id = auth.uid())
      AND status = 'accepted'
    )
  );

CREATE POLICY "Users can manage their own shared habits"
  ON public.shared_habits FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own shared habits"
  ON public.shared_habits FOR DELETE
  USING (auth.uid() = user_id);

-- Function to accept invitation and create partnership
CREATE OR REPLACE FUNCTION public.accept_partner_invitation(invitation_token TEXT)
RETURNS UUID AS $$
DECLARE
  v_invitation RECORD;
  v_partnership_id UUID;
  v_accepter_id UUID;
BEGIN
  v_accepter_id := auth.uid();
  
  -- Get invitation
  SELECT * INTO v_invitation
  FROM public.partner_invitations
  WHERE token = invitation_token
    AND used_at IS NULL
    AND expires_at > now();
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid or expired invitation';
  END IF;
  
  IF v_invitation.inviter_user_id = v_accepter_id THEN
    RAISE EXCEPTION 'Cannot partner with yourself';
  END IF;
  
  -- Check if partnership already exists
  IF EXISTS (
    SELECT 1 FROM public.accountability_partners
    WHERE (user_id = v_invitation.inviter_user_id AND partner_user_id = v_accepter_id)
       OR (user_id = v_accepter_id AND partner_user_id = v_invitation.inviter_user_id)
  ) THEN
    RAISE EXCEPTION 'Partnership already exists';
  END IF;
  
  -- Create partnership
  INSERT INTO public.accountability_partners (user_id, partner_user_id, status, invitation_id)
  VALUES (v_invitation.inviter_user_id, v_accepter_id, 'accepted', v_invitation.id)
  RETURNING id INTO v_partnership_id;
  
  -- Mark invitation as used
  UPDATE public.partner_invitations
  SET used_at = now()
  WHERE id = v_invitation.id;
  
  RETURN v_partnership_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create invitation
CREATE OR REPLACE FUNCTION public.create_partner_invitation()
RETURNS TEXT AS $$
DECLARE
  v_token TEXT;
BEGIN
  -- Generate unique token
  v_token := encode(gen_random_bytes(16), 'hex');
  
  INSERT INTO public.partner_invitations (inviter_user_id, token)
  VALUES (auth.uid(), v_token);
  
  RETURN v_token;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions on RPC functions to authenticated users
GRANT EXECUTE ON FUNCTION public.create_partner_invitation() TO authenticated;
GRANT EXECUTE ON FUNCTION public.accept_partner_invitation(TEXT) TO authenticated;
