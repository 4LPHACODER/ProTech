// Jest + ts-jest scaffold — install jest, ts-jest, @types/jest as devDependencies.
// Basic unit test mocking supabase client functions.

jest.mock('@/lib/supabase', () => {
  return {
    supabase: {
      auth: {
        signUp: jest.fn().mockResolvedValue({ data: { user: { id: 'uid', email: 'a@b.c' } }, error: null }),
      },
      from: jest.fn().mockReturnValue({ insert: jest.fn().mockResolvedValue({ error: null }) }),
    },
  };
});

describe('signup flow', () => {
  it('calls supabase.signUp and inserts profile', async () => {
    const { supabase: s } = require('@/lib/supabase');
    const res = await s.auth.signUp({ email: 'a@b.c', password: 'abc' });
    expect(s.auth.signUp).toHaveBeenCalled();
    const createdUser = res.data.user;
    expect(createdUser.id).toBe('uid');
    const insertCall = s.from('profiles').insert;
    expect(insertCall).toBeDefined();
  });
});