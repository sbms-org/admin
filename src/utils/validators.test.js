import { describe, it, expect } from 'vitest';
import {
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  categorySchema,
  bannerSchema,
  brandSchema,
  attributeSchema,
  userSchema,
  generalSettingsSchema,
  paymentSettingsSchema,
  emailSettingsSchema,
  chapaConfigSchema
} from './validators';

describe('validators', () => {
  describe('loginSchema', () => {
    it('should validate correct login data', async () => {
      const validData = {
        email: 'admin@ServiceBook.com',
        password: 'password123'
      };
      await expect(loginSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject invalid email', async () => {
      const invalidData = {
        email: 'not-an-email',
        password: 'password123'
      };
      await expect(loginSchema.validate(invalidData)).rejects.toThrow();
    });

    it('should reject missing email', async () => {
      const invalidData = {
        email: '',
        password: 'password123'
      };
      await expect(loginSchema.validate(invalidData)).rejects.toThrow('Email is required');
    });

    it('should reject short password', async () => {
      const invalidData = {
        email: 'admin@ServiceBook.com',
        password: '12345'
      };
      await expect(loginSchema.validate(invalidData)).rejects.toThrow('Password must be at least 6 characters');
    });

    it('should reject missing password', async () => {
      const invalidData = {
        email: 'admin@ServiceBook.com',
        password: ''
      };
      await expect(loginSchema.validate(invalidData)).rejects.toThrow();
    });
  });

  describe('forgotPasswordSchema', () => {
    it('should validate correct email', async () => {
      const validData = { email: 'user@example.com' };
      await expect(forgotPasswordSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject invalid email', async () => {
      const invalidData = { email: 'invalid' };
      await expect(forgotPasswordSchema.validate(invalidData)).rejects.toThrow();
    });

    it('should reject missing email', async () => {
      const invalidData = { email: '' };
      await expect(forgotPasswordSchema.validate(invalidData)).rejects.toThrow('Email is required');
    });
  });

  describe('resetPasswordSchema', () => {
    it('should validate matching passwords', async () => {
      const validData = {
        password: 'newpassword123',
        confirmPassword: 'newpassword123'
      };
      await expect(resetPasswordSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject non-matching passwords', async () => {
      const invalidData = {
        password: 'password123',
        confirmPassword: 'different123'
      };
      await expect(resetPasswordSchema.validate(invalidData)).rejects.toThrow('Passwords must match');
    });

    it('should reject short password', async () => {
      const invalidData = {
        password: '12345',
        confirmPassword: '12345'
      };
      await expect(resetPasswordSchema.validate(invalidData)).rejects.toThrow('Password must be at least 6 characters');
    });
  });

  describe('categorySchema', () => {
    it('should validate correct category data', async () => {
      const validData = {
        name: 'Electronics',
        slug: 'electronics',
        description: 'Electronic items',
        parentId: null,
        status: 'active'
      };
      await expect(categorySchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject missing name', async () => {
      const invalidData = {
        name: '',
        slug: 'test',
        status: 'active'
      };
      await expect(categorySchema.validate(invalidData)).rejects.toThrow('Name is required');
    });

    it('should reject missing slug', async () => {
      const invalidData = {
        name: 'Test',
        slug: '',
        status: 'active'
      };
      await expect(categorySchema.validate(invalidData)).rejects.toThrow('Slug is required');
    });
  });

  describe('bannerSchema', () => {
    it('should validate correct banner data', async () => {
      const validData = {
        title: 'Summer Sale',
        image: new File([''], 'banner.jpg'),
        linkType: 'product',
        linkValue: '123',
        position: 'home_main',
        sortOrder: 1,
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000),
        status: 'active'
      };
      await expect(bannerSchema.validate(validData)).resolves.toBeDefined();
    });

    it('should reject missing title', async () => {
      const invalidData = {
        title: '',
        image: new File([''], 'banner.jpg'),
        linkType: 'product',
        linkValue: '123',
        position: 'home_main',
        sortOrder: 1,
        startDate: new Date(),
        status: 'active'
      };
      await expect(bannerSchema.validate(invalidData)).rejects.toThrow('Title is required');
    });

    it('should reject end date before start date', async () => {
      const startDate = new Date();
      const endDate = new Date(Date.now() - 86400000);
      const invalidData = {
        title: 'Test',
        image: new File([''], 'banner.jpg'),
        linkType: 'product',
        linkValue: '123',
        position: 'home_main',
        sortOrder: 1,
        startDate,
        endDate,
        status: 'active'
      };
      await expect(bannerSchema.validate(invalidData)).rejects.toThrow('End date must be after start date');
    });
  });

  describe('brandSchema', () => {
    it('should validate correct brand data', async () => {
      const validData = {
        name: 'Samsung',
        slug: 'samsung',
        description: 'Electronics brand',
        logo: null,
        status: 'active'
      };
      await expect(brandSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject missing name', async () => {
      const invalidData = {
        name: '',
        slug: 'test',
        status: 'active'
      };
      await expect(brandSchema.validate(invalidData)).rejects.toThrow('Brand name is required');
    });
  });

  describe('attributeSchema', () => {
    it('should validate correct attribute data', async () => {
      const validData = {
        name: 'Color',
        values: ['Red', 'Blue', 'Green']
      };
      await expect(attributeSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject missing name', async () => {
      const invalidData = {
        name: '',
        values: ['Red']
      };
      await expect(attributeSchema.validate(invalidData)).rejects.toThrow('Attribute name is required');
    });

    it('should reject empty values array', async () => {
      const invalidData = {
        name: 'Color',
        values: []
      };
      await expect(attributeSchema.validate(invalidData)).rejects.toThrow('At least one value is required');
    });
  });

  describe('userSchema', () => {
    it('should validate correct user data', async () => {
      const validData = {
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '1234567890',
        role: 'customer',
        status: 'active'
      };
      await expect(userSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject invalid email', async () => {
      const invalidData = {
        fullName: 'John Doe',
        email: 'invalid',
        role: 'customer',
        status: 'active'
      };
      await expect(userSchema.validate(invalidData)).rejects.toThrow('Invalid email');
    });

    it('should reject invalid role', async () => {
      const invalidData = {
        fullName: 'John Doe',
        email: 'john@example.com',
        role: 'invalid_role',
        status: 'active'
      };
      await expect(userSchema.validate(invalidData)).rejects.toThrow();
    });
  });

  describe('generalSettingsSchema', () => {
    it('should validate correct settings', async () => {
      const validData = {
        platformName: 'ServiceBook',
        contactEmail: 'contact@ServiceBook.com',
        contactPhone: '+251911234567',
        timezone: 'Africa/Addis_Ababa',
        currency: 'ETB',
        language: 'en'
      };
      await expect(generalSettingsSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject missing platform name', async () => {
      const invalidData = {
        platformName: '',
        contactEmail: 'contact@ServiceBook.com',
        contactPhone: '+251911234567',
        timezone: 'Africa/Addis_Ababa',
        currency: 'ETB',
        language: 'en'
      };
      await expect(generalSettingsSchema.validate(invalidData)).rejects.toThrow('Platform name is required');
    });
  });

  describe('paymentSettingsSchema', () => {
    it('should validate correct payment settings', async () => {
      const validData = {
        commissionRate: 10,
        minimumOrderAmount: 100,
        taxRate: 15
      };
      await expect(paymentSettingsSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject commission rate over 100', async () => {
      const invalidData = {
        commissionRate: 150,
        minimumOrderAmount: 100,
        taxRate: 15
      };
      await expect(paymentSettingsSchema.validate(invalidData)).rejects.toThrow('Must be at most 100');
    });

    it('should reject negative minimum order amount', async () => {
      const invalidData = {
        commissionRate: 10,
        minimumOrderAmount: -100,
        taxRate: 15
      };
      await expect(paymentSettingsSchema.validate(invalidData)).rejects.toThrow('Must be at least 0');
    });
  });

  describe('emailSettingsSchema', () => {
    it('should validate correct email settings', async () => {
      const validData = {
        smtpHost: 'smtp.gmail.com',
        smtpPort: 587,
        smtpUser: 'user@gmail.com',
        smtpPassword: 'password',
        fromEmail: 'noreply@ServiceBook.com',
        fromName: 'ServiceBook'
      };
      await expect(emailSettingsSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject invalid from email', async () => {
      const invalidData = {
        smtpHost: 'smtp.gmail.com',
        smtpPort: 587,
        smtpUser: 'user@gmail.com',
        smtpPassword: 'password',
        fromEmail: 'invalid',
        fromName: 'ServiceBook'
      };
      await expect(emailSettingsSchema.validate(invalidData)).rejects.toThrow('Invalid email');
    });
  });

  describe('chapaConfigSchema', () => {
    it('should validate correct Chapa config', async () => {
      const validData = {
        publicKey: 'pub_test_123',
        secretKey: 'sec_test_456',
        encryptionKey: 'enc_test_789',
        testMode: true
      };
      await expect(chapaConfigSchema.validate(validData)).resolves.toEqual(validData);
    });

    it('should reject missing public key', async () => {
      const invalidData = {
        publicKey: '',
        secretKey: 'sec_test_456',
        encryptionKey: 'enc_test_789',
        testMode: false
      };
      await expect(chapaConfigSchema.validate(invalidData)).rejects.toThrow('Public key is required');
    });

    it('should reject missing secret key', async () => {
      const invalidData = {
        publicKey: 'pub_test_123',
        secretKey: '',
        encryptionKey: 'enc_test_789',
        testMode: false
      };
      await expect(chapaConfigSchema.validate(invalidData)).rejects.toThrow('Secret key is required');
    });

    it('should reject missing encryption key', async () => {
      const invalidData = {
        publicKey: 'pub_test_123',
        secretKey: 'sec_test_456',
        encryptionKey: '',
        testMode: false
      };
      await expect(chapaConfigSchema.validate(invalidData)).rejects.toThrow('Encryption key is required');
    });

    it('should allow testMode to be optional', async () => {
      const validData = {
        publicKey: 'pub_test_123',
        secretKey: 'sec_test_456',
        encryptionKey: 'enc_test_789'
      };
      await expect(chapaConfigSchema.validate(validData)).resolves.toBeDefined();
    });
  });
});
