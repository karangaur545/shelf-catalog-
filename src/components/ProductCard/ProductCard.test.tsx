import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { ProductCardVM } from '../../types/viewModels';
import { ProductCard } from './ProductCard';
import { routerFuture } from '../../routerFuture';

const product: ProductCardVM = {
  id: 7,
  title: 'Desk Lamp',
  thumbnail: 'lamp.webp',
  price: 12.74,
  originalPrice: 14.99,
  discountPercent: 15,
  rating: 4.6,
  stock: { level: 'in', label: 'In stock (12 left)' },
};

const renderCard = (p: ProductCardVM = product) =>
  render(
    <MemoryRouter future={routerFuture}>
      <ProductCard product={p} />
    </MemoryRouter>,
  );

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('ProductCard', () => {
  it('shows title link, prices, discount and a lazy image with fixed size', () => {
    renderCard();
    expect(screen.getByRole('link', { name: 'Desk Lamp' })).toHaveProperty('pathname', '/product/7');
    expect(screen.getByText('$12.74')).toBeTruthy();
    expect(screen.getByText('-15%')).toBeTruthy();
    const img = screen.getByRole('img', { name: 'Desk Lamp' });
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('width')).toBe('300');
    expect(img.getAttribute('height')).toBe('300');
  });

  it('shows the out-of-stock badge instead of the discount', () => {
    renderCard({ ...product, stock: { level: 'out', label: 'Out of stock' } });
    expect(screen.getByText('Out of stock')).toBeTruthy();
    expect(screen.queryByText('-15%')).toBeNull();
  });

  it('toggles the wishlist and saves it to localStorage', () => {
    renderCard();
    const heart = screen.getByRole('button', { name: 'Add Desk Lamp to wishlist' });
    fireEvent.click(heart);
    expect(heart.getAttribute('aria-pressed')).toBe('true');
    expect(JSON.parse(localStorage.getItem('shelf:wishlist') ?? '[]')).toHaveLength(1);
    fireEvent.click(heart);
    expect(JSON.parse(localStorage.getItem('shelf:wishlist') ?? '[]')).toHaveLength(0);
  });
});
