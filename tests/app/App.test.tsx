import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/app/App';

describe('HashGuard App integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the Overview dashboard and navigates across all 6 sections', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: /overview/i })).toBeInTheDocument();
    expect(screen.getByText(/hashes generated/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^hash generator$/i }));
    expect(screen.getByRole('heading', { name: /^input$/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^file verifier$/i }));
    expect(screen.getByRole('heading', { name: /verification input/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^hash comparison$/i }));
    expect(screen.getByRole('heading', { name: /compare files \(sha-256\)/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^history$/i }));
    expect(screen.getByRole('heading', { name: /audit history/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^about$/i }));
    expect(screen.getByRole('heading', { name: /architecture/i })).toBeInTheDocument();
  });

  it('generates a SHA-256 text digest and records it in history', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^hash generator$/i }));

    const textarea = screen.getByLabelText(/input text/i);
    fireEvent.change(textarea, { target: { value: 'abc' } });

    fireEvent.click(screen.getByRole('button', { name: /generate sha-256/i }));

    await waitFor(() => {
      expect(
        screen.getByText('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /^history$/i }));
    expect(screen.getByText(/text input \(3 b\)/i)).toBeInTheDocument();
  });

  it('shows validation error when generating with empty text input', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^hash generator$/i }));
    fireEvent.click(screen.getByRole('button', { name: /generate sha-256/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/please enter text to hash/i);
  });
});
