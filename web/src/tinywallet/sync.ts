import type {SupabaseClient} from '@supabase/supabase-js';
import type {Envelope} from './vault';

export type VaultRow = {revision:number; payload:Envelope};
export class SyncConflict extends Error {}

export async function readVault(client: SupabaseClient, userId: string): Promise<VaultRow | null> {
  const {data, error} = await client.from('tinywallet_vaults').select('revision,payload').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data as VaultRow | null;
}

/** A conditional update detects a changed revision instead of silently overwriting it. */
export async function saveVault(client: SupabaseClient, userId: string, payload: Envelope, revision: number | null): Promise<number> {
  if (revision === null) {
    const {error} = await client.from('tinywallet_vaults').insert({user_id:userId, revision:1, payload});
    if (error?.code === '23505') throw new SyncConflict('Vault already exists');
    if (error) throw error;
    return 1;
  }
  const next = revision + 1;
  if (!Number.isSafeInteger(next)) throw new Error('Invalid revision');
  const {data, error} = await client.from('tinywallet_vaults').update({revision:next, payload, updated_at:new Date().toISOString()})
    .eq('user_id', userId).eq('revision', revision).select('revision').maybeSingle();
  if (error) throw error;
  if (!data) throw new SyncConflict('Vault changed on another device');
  return next;
}

export async function deleteVault(client:SupabaseClient,userId:string,revision:number):Promise<void> {
  const {data,error}=await client.from('tinywallet_vaults').delete().eq('user_id',userId).eq('revision',revision).select('revision').maybeSingle();
  if(error)throw error;
  if(!data)throw new SyncConflict('Vault changed on another device');
}
