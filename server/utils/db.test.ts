import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildCart,
  createSession,
  db,
  finalPrice,
  findProduct,
  getCartMap,
  newOrderId,
  resetDb,
  round2,
  toPublicUser,
} from './db';

beforeEach(resetDb);

describe('round2', () => {
  it.each([
    [1.234, 1.23],
    [1.235, 1.24],
    [0.1 + 0.2, 0.3],
    [10, 10],
  ])('rounds %d to %d', (value, rounded) => {
    expect(round2(value)).toBe(rounded);
  });
});

describe('finalPrice', () => {
  it.each([
    [100, 0, 100],
    [100, 25, 75],
    [99.99, 10, 89.99],
    [100, 90, 10],
  ])('$%d with %d%% off is $%d', (price, discount, final) => {
    expect(finalPrice({ price, discount })).toBe(final);
  });
});

describe('toPublicUser', () => {
  it('leaves out the password', () => {
    expect(toPublicUser(db.users[0]!)).not.toHaveProperty('password');
  });

  it('copies the address, so callers cannot change the stored one', () => {
    const user = db.users.find((u) => u.address)!;
    const copy = toPublicUser(user);

    expect(copy.address).toEqual(user.address);
    expect(copy.address).not.toBe(user.address);
  });

  it('keeps a missing address as null', () => {
    expect(toPublicUser({ ...db.users[0]!, address: null }).address).toBeNull();
  });
});

describe('createSession', () => {
  it('stores a new token for every login', () => {
    const first = createSession(1);
    const second = createSession(1);

    expect(first).not.toBe(second);
    expect(db.sessions.get(first)).toBe(1);
    expect(db.sessions.get(second)).toBe(1);
  });
});

describe('findProduct', () => {
  it('returns the product', () => {
    expect(findProduct(1)).toBe(db.products[0]);
  });

  it('throws a 404 for an unknown id', () => {
    expect(() => findProduct(9999)).toThrow(
      expect.objectContaining({ statusCode: 404, message: 'Product 9999 not found.' }),
    );
  });
});

describe('getCartMap', () => {
  it('creates an empty cart once per user', () => {
    const cart = getCartMap(1);

    expect(cart.size).toBe(0);
    expect(getCartMap(1)).toBe(cart);
    expect(getCartMap(2)).not.toBe(cart);
  });
});

describe('buildCart', () => {
  it('is empty for a new user', () => {
    expect(buildCart(1)).toEqual({ items: [], itemCount: 0, subtotal: 0 });
  });

  it('adds up discounted prices', () => {
    const [a, b] = db.products as [(typeof db.products)[0], (typeof db.products)[0]];
    Object.assign(a, { price: 100, discount: 10 });
    Object.assign(b, { price: 19.99, discount: 0 });
    getCartMap(1).set(a.id, 2).set(b.id, 3);

    const cart = buildCart(1);

    expect(cart.items).toHaveLength(2);
    expect(cart.items[0]).toEqual({
      productId: a.id,
      name: a.name,
      price: 90,
      quantity: 2,
      lineTotal: 180,
      stock: a.stock,
      category: a.category,
      color: a.color,
    });
    expect(cart.items[1]).toMatchObject({ price: 19.99, quantity: 3, lineTotal: 59.97 });
    expect(cart.itemCount).toBe(5);
    expect(cart.subtotal).toBe(239.97);
  });

  it('skips products that no longer exist', () => {
    getCartMap(1).set(9999, 2);

    expect(buildCart(1).items).toEqual([]);
  });
});

describe('newOrderId', () => {
  it('counts up from ORD-1001', () => {
    expect([newOrderId(), newOrderId()]).toEqual(['ORD-1001', 'ORD-1002']);
  });
});

describe('resetDb', () => {
  it('restores the seed data', () => {
    const original = db.products[0]!.name;
    db.products[0]!.name = 'Changed';
    db.users.pop();
    getCartMap(1).set(1, 1);
    createSession(1);
    newOrderId();

    resetDb();

    expect(db.products[0]!.name).toBe(original);
    expect(db.users.length).toBe(db.nextUserId - 1);
    expect(db.carts.size).toBe(0);
    expect(db.sessions.size).toBe(0);
    expect(db.orders).toEqual([]);
    expect(db.nextOrderNumber).toBe(1001);
  });
});
