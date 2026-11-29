import * as yup from 'yup';

// Login validation schema
export const loginSchema = yup.object({
  email: yup
    .string()
    .email('Please enter a valid email address')
    .required('Email is required'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required')
});

// Forgot password validation schema
export const forgotPasswordSchema = yup.object({
  email: yup
    .string()
    .email('Please enter a valid email address')
    .required('Email is required')
});

// Reset password validation schema
export const resetPasswordSchema = yup.object({
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password'), null], 'Passwords must match')
    .required('Please confirm your password')
});

// Category validation schema
export const categorySchema = yup.object({
  name: yup.string().required('Name is required'),
  slug: yup.string().required('Slug is required'),
  description: yup.string(),
  parentId: yup.number().nullable(),
  status: yup.string().oneOf(['active', 'inactive'])
});

// Banner validation schema
export const bannerSchema = yup.object({
  title: yup.string().required('Title is required'),
  image: yup.mixed().required('Image is required'),
  linkType: yup.string().oneOf(['product', 'category', 'url']).required('Link type is required'),
  linkValue: yup.string().required('Link value is required'),
  position: yup.string().required('Position is required'),
  sortOrder: yup.number().required('Sort order is required'),
  startDate: yup.date().required('Start date is required'),
  endDate: yup.date().min(yup.ref('startDate'), 'End date must be after start date').nullable(),
  status: yup.string().oneOf(['active', 'inactive']).required('Status is required')
});

// Brand validation schema
export const brandSchema = yup.object({
  name: yup.string().required('Brand name is required'),
  slug: yup.string().required('Slug is required'),
  description: yup.string(),
  logo: yup.mixed().nullable(),
  status: yup.string().oneOf(['active', 'inactive'])
});

// Attribute validation schema
export const attributeSchema = yup.object({
  name: yup.string().required('Attribute name is required'),
  values: yup.array().of(yup.string()).min(1, 'At least one value is required')
});

// User validation schema
export const userSchema = yup.object({
  fullName: yup.string().required('Full name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phone: yup.string().nullable(),
  role: yup.string().oneOf(['customer', 'seller', 'admin']).required('Role is required'),
  status: yup.string().oneOf(['active', 'suspended']).required('Status is required')
});

// Settings validation schemas
export const generalSettingsSchema = yup.object({
  platformName: yup.string().required('Platform name is required'),
  contactEmail: yup.string().email('Invalid email').required('Contact email is required'),
  contactPhone: yup.string().required('Contact phone is required'),
  timezone: yup.string().required('Timezone is required'),
  currency: yup.string().required('Currency is required'),
  language: yup.string().required('Language is required')
});

export const paymentSettingsSchema = yup.object({
  commissionRate: yup.number().min(0, 'Must be at least 0').max(100, 'Must be at most 100').required('Commission rate is required'),
  minimumOrderAmount: yup.number().min(0, 'Must be at least 0').required('Minimum order amount is required'),
  taxRate: yup.number().min(0, 'Must be at least 0').max(100, 'Must be at most 100').required('Tax rate is required')
});

export const emailSettingsSchema = yup.object({
  smtpHost: yup.string().required('SMTP host is required'),
  smtpPort: yup.number().required('SMTP port is required'),
  smtpUser: yup.string().required('SMTP user is required'),
  smtpPassword: yup.string().required('SMTP password is required'),
  fromEmail: yup.string().email('Invalid email').required('From email is required'),
  fromName: yup.string().required('From name is required')
});

// Chapa configuration validation schema
export const chapaConfigSchema = yup.object({
  publicKey: yup.string().required('Public key is required'),
  secretKey: yup.string().required('Secret key is required'),
  encryptionKey: yup.string().required('Encryption key is required'),
  testMode: yup.boolean()
});
