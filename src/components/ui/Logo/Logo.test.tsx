import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Logo } from './Logo';

describe('Logo', () => {
  it('is decorative by default, so text next to it names the link once', () => {
    const { container } = render(<Logo />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('becomes an image with a name when given a label', () => {
    render(<Logo label="Atlas" />);
    expect(screen.getByRole('img', { name: 'Atlas' })).toBeInTheDocument();
  });

  it('paints with semantic tokens, not fixed colors', () => {
    const { container } = render(<Logo />);
    expect(container.querySelector('rect')).toHaveClass('fill-primary');
    expect(container.querySelector('g')).toHaveClass('stroke-primary-fg');
    expect(container.innerHTML).not.toMatch(/#[0-9a-f]{3,8}/i);
  });
});
