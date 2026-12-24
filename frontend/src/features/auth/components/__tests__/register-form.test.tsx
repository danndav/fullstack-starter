import { db } from '@/testing/mocks/db';
import { renderApp, screen, waitFor } from '@/testing/test-utils';

import { RegisterForm } from '../register-form';

describe('RegisterForm', () => {
  it('creates an account', async () => {
    const onSuccess = vi.fn();
    const { user } = renderApp(<RegisterForm onSuccess={onSuccess} />);

    await user.type(screen.getByLabelText(/name/i), 'Grace Hopper');
    await user.type(screen.getByLabelText(/email/i), 'grace@example.com');
    await user.type(screen.getByLabelText(/password/i), 'long-enough-password');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(db.users.map((u) => u.email)).toEqual(['grace@example.com']);
  });

  it('asks for a longer password', async () => {
    const { user } = renderApp(<RegisterForm onSuccess={vi.fn()} />);

    await user.type(screen.getByLabelText(/password/i), 'short');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText('Use at least 8 characters')).toBeInTheDocument();
    expect(db.users).toHaveLength(0);
  });
});
