import { getSupabase } from '@/lib/supabase';
import { DEFAULT_PARTNERS, type Partner } from '@/shared/lib/partners';

const PREFIX = 'home-partner:';
type Entry = { partner: Partner; hidden?: true };

export async function listPartners(): Promise<Partner[]> {
    const partners = new Map(DEFAULT_PARTNERS.map((partner) => [partner.id, partner]));
    const batchSize = 500;
    for (let offset = 0; ; offset += batchSize) {
        const { data, error } = await getSupabase().from('config')
            .select('config_key,data').like('config_key', `${PREFIX}%`)
            .order('config_key').range(offset, offset + batchSize - 1);
        if (error) throw error;
        for (const row of data) {
            const id = row.config_key.slice(PREFIX.length);
            const entry = row.data as Entry;
            if ('hidden' in entry) partners.delete(id);
            else partners.set(id, entry.partner);
        }
        if (data.length < batchSize) break;
    }
    return [...partners.values()];
}

export async function savePartnerEntry(id: string, entry: Entry) {
    const { error } = await getSupabase().from('config').upsert({
        config_key: `${PREFIX}${id}`, data: entry, updated_at: new Date().toISOString(),
    }, { onConflict: 'config_key' });
    if (error) throw error;
}
