import { describe, it, expect, vi, beforeEach } from 'vitest';
const mocks = vi.hoisted(() => ({ from: vi.fn(), remove: vi.fn(), invite: vi.fn() }));
vi.mock('@tanstack/react-query', () => ({ useMutation: (options: unknown) => options, useQueryClient: () => ({ invalidateQueries: vi.fn() }), useQuery: vi.fn() }));
vi.mock('@tanstack/react-start', () => ({ useServerFn: () => mocks.remove }));
vi.mock('@/lib/contactRemoval.functions', () => ({ removeMemberContacts: {} }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: mocks.from, auth: { getSession: async () => ({ data: { session: { user: { id: 'admin' } } } }) } } }));
vi.mock('@/contexts/MembersDataContext', () => ({ useMembersData: vi.fn() }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: vi.fn() }));
vi.mock('@/lib/contactInvites', () => ({ newContactEmails: () => [], sendContactInvites: mocks.invite }));
import { useSaveMemberEdit } from '@/hooks/useMemberEdits';
const oldContact = { naam: 'Old source contact', email: 'old@example.test' };
const currentContact = { naam: 'Current contact', email: 'current@example.test' };
function setup(existing: boolean, writeError: Error | null = null, readError: Error | null = null) {
  const writes = { update: vi.fn(), insert: vi.fn(), upsert: vi.fn(() => { throw new Error('INSERT guard sees original contacts'); }) };
  let reads = 0;
  mocks.from.mockImplementation(() => {
    const q: any = { select: () => q, eq: () => q, maybeSingle: async () => ++reads === 1
      ? { data: { data: { contacten: [oldContact] } } }
      : { data: existing ? { data: { contacten: [currentContact], website: 'keep.test' } } : null, error: readError },
      single: async () => ({ data: writeError ? null : { member_id: 9 }, error: writeError }),
    };
    for (const key of ['update', 'insert', 'upsert'] as const) q[key] = (value: unknown) => { writes[key](value); return q; };
    return q;
  });
  return writes;
}
async function save() {
  const mutation = useSaveMemberEdit() as unknown as { mutationFn: (input: unknown) => Promise<void> };
  await mutation.mutationFn({ member_id: 9, data: { locaties: [{ naam: 'Haarlem', plaats: 'Haarlem' }] } });
}
beforeEach(() => { vi.clearAllMocks(); mocks.remove.mockResolvedValue({ removed: false, accounts: 0 }); });
describe('member save preserves current approved contacts', () => {
  it('updates existing edits without triggering the INSERT guard against old contacts', async () => {
    const writes = setup(true); await save();
    expect(writes.upsert).not.toHaveBeenCalled(); expect(writes.insert).not.toHaveBeenCalled();
    expect(writes.update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ contacten: [currentContact], website: 'keep.test', locaties: [{ naam: 'Haarlem', plaats: 'Haarlem' }] }) }));
    expect(mocks.remove).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ confirmed: false }) }));
  });
  it('inserts only when no approved edit exists', async () => { const writes = setup(false); await save(); expect(writes.insert).toHaveBeenCalledTimes(1); expect(writes.update).not.toHaveBeenCalled(); });
  it('keeps a database guard rejection and does not retry by inserting', async () => { const writes = setup(true, new Error('guard rejection')); await expect(save()).rejects.toThrow('guard rejection'); expect(writes.insert).not.toHaveBeenCalled(); });
  it('stops on a failed read rather than assuming there are no existing edits', async () => { const writes = setup(false, null, new Error('read failed')); await expect(save()).rejects.toThrow('read failed'); expect(writes.insert).not.toHaveBeenCalled(); expect(mocks.remove).not.toHaveBeenCalled(); });
});
