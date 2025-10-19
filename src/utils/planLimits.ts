import type { User } from '../types';

export interface PlanLimits {
  properties: number;
  rooms: number;
  invoices: number;
  name: string;
  price: number;
}

export const PLAN_LIMITS: Record<'free' | 'premium', PlanLimits> = {
  free: {
    properties: 1,
    rooms: 6,
    invoices: 20,
    name: 'Free Plan',
    price: 0,
  },
  premium: {
    properties: 3,
    rooms: 12,
    invoices: Infinity,
    name: 'Premium Plan',
    price: 299,
  },
};

export function getPlanLimits(user: User): PlanLimits {
  return PLAN_LIMITS[user.plan];
}

export function canCreateProperty(user: User, currentCount: number): boolean {
  const limits = getPlanLimits(user);
  return currentCount < limits.properties;
}

export function canCreateRoom(user: User, currentCount: number): boolean {
  const limits = getPlanLimits(user);
  return currentCount < limits.rooms;
}

export function canGenerateInvoice(user: User, currentCount: number): boolean {
  const limits = getPlanLimits(user);
  return currentCount < limits.invoices;
}

export function getRemainingProperties(user: User, currentCount: number): number {
  const limits = getPlanLimits(user);
  return Math.max(0, limits.properties - currentCount);
}

export function getRemainingRooms(user: User, currentCount: number): number {
  const limits = getPlanLimits(user);
  return Math.max(0, limits.rooms - currentCount);
}

export function getRemainingInvoices(user: User, currentCount: number): number {
  const limits = getPlanLimits(user);
  if (limits.invoices === Infinity) return Infinity;
  return Math.max(0, limits.invoices - currentCount);
}

export function getUsagePercentage(current: number, limit: number): number {
  if (limit === Infinity) return 0;
  return Math.min(100, (current / limit) * 100);
}
