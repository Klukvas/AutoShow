import { describe, expect, it } from 'vitest';
import {
  MESSAGE_MAX,
  composeMessage,
  isValidEmail,
  isValidPhone,
  messageMaxLength,
  utmFromSearch,
  validateLeadFields,
  validateSellFields,
} from './lead-validation';

describe('isValidPhone', () => {
  it('counts digits only, 10 to 15 of them', () => {
    expect(isValidPhone('+38 (067) 123-45-67')).toBe(true);
    expect(isValidPhone('067 123')).toBe(false);
    expect(isValidPhone('1'.repeat(16))).toBe(false);
  });
});

describe('isValidEmail', () => {
  it('wants a local part, an @ and a dotted domain', () => {
    expect(isValidEmail('a@b.ua')).toBe(true);
    expect(isValidEmail('a@b')).toBe(false);
    expect(isValidEmail('a b@c.ua')).toBe(false);
  });
});

describe('validateLeadFields', () => {
  it('requires name and phone, and an email only when given', () => {
    expect(validateLeadFields({ name: '', phone: '', email: '' })).toEqual({
      name: 'errorName',
      phone: 'errorPhone',
    });
    expect(validateLeadFields({ name: 'A', phone: '0671234567', email: 'bad' })).toEqual({
      email: 'errorEmail',
    });
    expect(validateLeadFields({ name: 'A', phone: '0671234567', email: '' })).toEqual({});
  });
});

describe('validateSellFields', () => {
  it('requires name, phone and make', () => {
    expect(validateSellFields({ name: '', phone: '1', carMake: '' })).toEqual({
      name: 'errorRequired',
      phone: 'errorPhone',
      carMake: 'errorRequired',
    });
    expect(validateSellFields({ name: 'A', phone: '0671234567', carMake: 'BMW' })).toEqual({});
  });
});

describe('composeMessage', () => {
  it('puts the context prefix before the visitor text and normalises line breaks', () => {
    expect(composeMessage('Порівняння: A, B', 'Привіт\r\nде?')).toBe('Порівняння: A, B\n\nПривіт\nде?');
  });

  it('is undefined when there is neither', () => {
    expect(composeMessage(undefined, '  ')).toBeUndefined();
    expect(composeMessage('  ', '')).toBeUndefined();
  });

  it('leaves room for the prefix under the server cap', () => {
    expect(messageMaxLength(undefined)).toBe(MESSAGE_MAX);
    expect(messageMaxLength('abc')).toBe(MESSAGE_MAX - 3 - 2);
  });
});

describe('utmFromSearch', () => {
  it('keeps utm_* params only', () => {
    expect(utmFromSearch('?utm_source=ig&x=1&utm_campaign=a')).toEqual({
      utm_source: 'ig',
      utm_campaign: 'a',
    });
    expect(utmFromSearch('?x=1')).toBeUndefined();
  });
});
