export interface CheckoutInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const validCheckout: CheckoutInfo = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  postalCode: 'M5V-2T6',
};

export const invalidCheckouts = {
  empty: { firstName: '', lastName: '', postalCode: '' } as CheckoutInfo,
  missingLastName: { firstName: 'Grace', lastName: '', postalCode: '10001' } as CheckoutInfo,
  missingPostalCode: { firstName: 'Alan', lastName: 'Turing', postalCode: '' } as CheckoutInfo,
};

export const products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTshirt: 'Sauce Labs Bolt T-Shirt',
  fleeceJacket: 'Sauce Labs Fleece Jacket',
  onesie: 'Sauce Labs Onesie',
  redTshirt: 'Test.allTheThings() T-Shirt (Red)',
} as const;

export type ProductName = (typeof products)[keyof typeof products];
