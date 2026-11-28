/**
 * Test data factory.
 * Every call returns a brand-new, unique user so tests never depend on each other
 * and can safely run in parallel on a shared public environment.
 */

export interface User {
  title: 'Mr' | 'Mrs';
  name: string;
  email: string;
  password: string;
  birthDay: string;
  birthMonth: string;
  birthYear: string;
  firstName: string;
  lastName: string;
  company: string;
  address1: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
}

const FIRST_NAMES = ['Lina', 'Sara', 'Yasmine', 'Nora', 'Ines', 'Maya', 'Amel', 'Rania'];
const LAST_NAMES = ['Benali', 'Martin', 'Haddad', 'Durand', 'Mansouri', 'Lefevre'];
const CITIES = [
  { city: 'Toronto', state: 'Ontario', zipcode: 'M5V 2T6' },
  { city: 'Montreal', state: 'Quebec', zipcode: 'H2X 1Y4' },
  { city: 'Vancouver', state: 'British Columbia', zipcode: 'V6B 1A1' },
];

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

export function uniqueId(): string {
  return `${Date.now()}${Math.floor(Math.random() * 10_000)}`;
}

export function buildUser(overrides: Partial<User> = {}): User {
  const id = uniqueId();
  const firstName = pick(FIRST_NAMES);
  const lastName = pick(LAST_NAMES);
  const place = pick(CITIES);

  return {
    title: 'Mrs',
    name: `${firstName} QA`,
    email: `qa.${id}@example.com`,
    password: `Pw!${id}`,
    birthDay: '15',
    birthMonth: '6',
    birthYear: '1994',
    firstName,
    lastName,
    company: 'QA Portfolio Inc.',
    address1: `${Math.floor(Math.random() * 900) + 100} Test Street`,
    address2: 'Suite 42',
    country: 'Canada',
    state: place.state,
    city: place.city,
    zipcode: place.zipcode,
    mobileNumber: `+1555${id.slice(-7)}`,
    ...overrides,
  };
}

export const TEST_CARD = {
  nameOnCard: 'QA Tester',
  number: '4242424242424242',
  cvc: '123',
  expiryMonth: '12',
  expiryYear: '2030',
} as const;
