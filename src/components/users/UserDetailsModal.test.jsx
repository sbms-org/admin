import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import UserDetailsModal from './UserDetailsModal';
import { userService } from '../../services/users';

// Mock the services
vi.mock('../../services/users', () => ({
  userService: {
    getUserById: vi.fn()
  }
}));

// Mock the toast utility
vi.mock('../../utils/toast', () => ({
  showError: vi.fn()
}));

// Mock the formatters
vi.mock('../../utils/formatters', () => ({
  formatDate: vi.fn((date) => new Date(date).toLocaleDateString()),
  formatCurrency: vi.fn((amount) => `ETB ${amount.toFixed(2)}`)
}));

describe('UserDetailsModal', () => {
  const mockUser = {
    id: 1,
    fullName: 'John Doe',
    email: 'john@example.com',
    phone: '+251911234567',
    role: 'customer',
    status: 'active',
    createdAt: '2024-01-15T10:00:00Z',
    orders: [
      {
        id: 1,
        orderNumber: 'ORD-001',
        createdAt: '2024-02-01T10:00:00Z',
        itemCount: 3,
        totalAmount: 1500,
        status: 'delivered'
      },
      {
        id: 2,
        orderNumber: 'ORD-002',
        createdAt: '2024-02-10T10:00:00Z',
        itemCount: 2,
        totalAmount: 800,
        status: 'pending'
      }
    ],
    orderStats: {
      totalOrders: 2,
      totalSpent: 2300,
      averageOrderValue: 1150
    }
  };

  const mockSellerUser = {
    id: 2,
    fullName: 'Jane Smith',
    email: 'jane@example.com',
    phone: '+251922345678',
    role: 'seller',
    status: 'active',
    createdAt: '2024-01-10T10:00:00Z',
    seller: {
      businessName: 'Jane\'s Store',
      businessAddress: '123 Main St, Addis Ababa',
      businessPhone: '+251933456789',
      businessEmail: 'business@janestore.com',
      approvalStatus: 'approved',
      approvedAt: '2024-01-15T10:00:00Z',
      productCount: 25,
      totalSales: 50000
    },
    orders: []
  };

  const mockOnClose = vi.fn();

