import { render, screen } from '@testing-library/react';
import React from 'react';
import { expect, test } from 'vitest';

import App from './App';

test('pokazuje ekran logowania, gdy nikt nie jest zalogowany', async () => {
  render(<App />);
  expect(await screen.findByText('wspólne i osobiste')).toBeInTheDocument();
});
