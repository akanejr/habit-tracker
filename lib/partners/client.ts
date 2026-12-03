import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export type Partnership = {
  id: string;
  user_id: string;
  partner_user_id: string;
  status: "pending" | "accepted" | "declined";
  invitation_id: string | null;
  created_at: string;
  updated_at: string;
};

export type PartnerInvitation = {
  id: string;
  inviter_user_id: string;
  token: string;
  expires_at: string;
  used_at: string | null;
  created_at: string;
};

export type SharedHabit = {
  id: string;
  partnership_id: string;
  user_id: string;
  habit_id: string;
  created_at: string;
};

export type PartnerInfo = {
  partnership: Partnership;
  partnerUserId: string;
  partnerName: string | null;
  partnerEmail: string | null;
  sharedHabits: SharedHabit[];
};

/**
 * Create a new partner invitation and return the token
 */
export async function createInvitation(client: SupabaseClient<Database>): Promise<string> {
  const { data, error } = await client.rpc("create_partner_invitation");
  if (error) throw error;
  return data;
}

/**
 * Accept a partner invitation using the token
 */
export async function acceptInvitation(
  client: SupabaseClient<Database>,
  token: string
): Promise<string> {
  const { data, error } = await client.rpc("accept_partner_invitation", {
    invitation_token: token,
  });
  if (error) throw error;
  return data;
}

/**
 * Get all partnerships for the current user
 */
export async function getPartnerships(
  client: SupabaseClient<Database>,
  userId: string
): Promise<Partnership[]> {
  const { data, error } = await client
    .from("accountability_partners")
    .select("*")
    .or(`user_id.eq.${userId},partner_user_id.eq.${userId}`)
    .eq("status", "accepted")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Get shared habits for a partnership
 */
export async function getSharedHabits(
  client: SupabaseClient<Database>,
  partnershipId: string
): Promise<SharedHabit[]> {
  const { data, error } = await client
    .from("shared_habits")
    .select("*")
    .eq("partnership_id", partnershipId);

  if (error) throw error;
  return data || [];
}

/**
 * Share a habit with a partner
 */
export async function shareHabit(
  client: SupabaseClient<Database>,
  partnershipId: string,
  userId: string,
  habitId: string
): Promise<void> {
  const { error } = await client.from("shared_habits").insert({
    partnership_id: partnershipId,
    user_id: userId,
    habit_id: habitId,
  });
  if (error) throw error;
}

/**
 * Unshare a habit with a partner
 */
export async function unshareHabit(
  client: SupabaseClient<Database>,
  partnershipId: string,
  userId: string,
  habitId: string
): Promise<void> {
  const { error } = await client
    .from("shared_habits")
    .delete()
    .eq("partnership_id", partnershipId)
    .eq("user_id", userId)
    .eq("habit_id", habitId);
  if (error) throw error;
}

/**
 * Remove a partnership
 */
export async function removePartnership(
  client: SupabaseClient<Database>,
  partnershipId: string
): Promise<void> {
  const { error } = await client
    .from("accountability_partners")
    .delete()
    .eq("id", partnershipId);
  if (error) throw error;
}

/**
 * Get partner info with their shared habits
 */
export async function getPartnerInfo(
  client: SupabaseClient<Database>,
  partnerships: Partnership[],
  currentUserId: string
): Promise<PartnerInfo[]> {
  const partnerInfos: PartnerInfo[] = [];

  for (const partnership of partnerships) {
    const partnerUserId =
      partnership.user_id === currentUserId
        ? partnership.partner_user_id
        : partnership.user_id;

    // Get partner's profile info
    const { data: profile } = await client
      .from("profiles")
      .select("display_name, avatar_url")
      .eq("id", partnerUserId)
      .single();

    // Get shared habits for this partnership
    const sharedHabits = await getSharedHabits(client, partnership.id);

    partnerInfos.push({
      partnership,
      partnerUserId,
      partnerName: profile?.display_name || null,
      partnerEmail: null,
      sharedHabits,
    });
  }

  return partnerInfos;
}
