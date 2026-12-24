import { createUser } from '@/testing/mocks/db';
import { renderApp, screen, waitFor } from '@/testing/test-utils';

import { LoginForm } from '../login-form';

describe('LoginForm', () => {
  it('signs in with the right email and password', async () => {
    createUser({ email: 'ada@example.com', password: 'correct-horse-battery' });
    const onSuccess = vi.fn();
    const { user } = renderApp(<LoginForm onSuccess={onSuccess} />);

    await user.type(screen.getByLabelText(/email/i), 'ada@example.com');
    await user.type(screen.getByLabelText(/password/i), 'correct-horse-battery');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
  });

  it('shows the API’s message when the password is wrong', async () => {
    createUser({ email: 'ada@example.com' });
    const onSuccess = vi.fn();
    const { user } = renderApp(<LoginForm onSuccess={onSuccess} />);

    await user.type(screen.getByLabelText(/email/i), 'ada@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrong-password');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('checks the fields before calling the API', async () => {
    const { user } = renderApp(<LoginForm onSuccess={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Enter your password')).toBeInTheDocument();
  });
});
