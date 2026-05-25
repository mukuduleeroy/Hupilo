/**
 * validation.ts
 * Form validation rules for Hupilo input screens.
 */

// ── Generic ────────────────────────────────────────────────────────
export type ValidationResult = { valid: boolean; error?: string };

export function required(value: string, fieldName = 'This field'): ValidationResult {
  if (!value.trim()) return { valid: false, error: `${fieldName} is required` };
  return { valid: true };
}

export function minLength(value: string, min: number, fieldName = 'This field'): ValidationResult {
  if (value.trim().length < min) return { valid: false, error: `${fieldName} must be at least ${min} characters` };
  return { valid: true };
}

// ── Money ──────────────────────────────────────────────────────────
export function validateAmount(value: string): ValidationResult {
  if (!value) return { valid: false, error: 'Amount is required' };
  const n = parseFloat(value);
  if (isNaN(n)) return { valid: false, error: 'Enter a valid number' };
  if (n <= 0)   return { valid: false, error: 'Amount must be greater than $0' };
  if (n > 999_999) return { valid: false, error: 'Amount seems too large' };
  return { valid: true };
}

export function validateMaxPayment(amount: string, maxOwed: number): ValidationResult {
  const res = validateAmount(amount);
  if (!res.valid) return res;
  if (parseFloat(amount) > maxOwed) {
    return { valid: false, error: `Payment exceeds outstanding balance of $${maxOwed.toFixed(2)}` };
  }
  return { valid: true };
}

// ── Customer ───────────────────────────────────────────────────────
export function validateCustomerName(name: string): ValidationResult {
  if (!name.trim()) return { valid: false, error: 'Customer name is required' };
  if (name.trim().length < 2) return { valid: false, error: 'Name must be at least 2 characters' };
  if (name.trim().length > 60) return { valid: false, error: 'Name is too long (max 60 characters)' };
  return { valid: true };
}

export function validatePhone(phone: string): ValidationResult {
  if (!phone) return { valid: true }; // optional
  const cleaned = phone.replace(/[\s\-\(\)]/g, '');
  if (!/^\+?[\d]{7,15}$/.test(cleaned)) {
    return { valid: false, error: 'Enter a valid phone number' };
  }
  return { valid: true };
}

// ── Stock ──────────────────────────────────────────────────────────
export function validateStockItem(name: string, qty: string, sell: string): ValidationResult {
  if (!name.trim())     return { valid: false, error: 'Item name is required' };
  if (!qty)             return { valid: false, error: 'Quantity is required' };
  if (parseFloat(qty) < 0) return { valid: false, error: 'Quantity cannot be negative' };
  return { valid: true };
}

export function validateStockAdjustment(qty: string, currentQty: number, type: 'in' | 'out'): ValidationResult {
  const n = parseFloat(qty);
  if (!qty || isNaN(n) || n <= 0) return { valid: false, error: 'Enter a valid quantity greater than 0' };
  if (type === 'out' && n > currentQty) {
    return { valid: false, error: `Cannot remove more than current stock (${currentQty})` };
  }
  return { valid: true };
}

// ── PIN ────────────────────────────────────────────────────────────
export function validatePin(pin: string): ValidationResult {
  if (pin.length !== 4) return { valid: false, error: 'PIN must be exactly 4 digits' };
  if (!/^\d{4}$/.test(pin)) return { valid: false, error: 'PIN must contain only numbers' };
  if (['0000','1111','2222','3333','4444','5555','6666','7777','8888','9999','1234','4321'].includes(pin)) {
    return { valid: false, error: 'PIN is too simple — choose a harder one' };
  }
  return { valid: true };
}

// ── Date ───────────────────────────────────────────────────────────
export function validateDueDate(dateStr: string): ValidationResult {
  if (!dateStr) return { valid: true }; // optional
  // Accept common formats: "31 May 2024", "2024-05-31"
  const patterns = [
    /^\d{1,2}\s+\w+\s+\d{4}$/, // "31 May 2024"
    /^\d{4}-\d{2}-\d{2}$/,      // "2024-05-31"
    /^\d{1,2}\/\d{1,2}\/\d{4}$/ // "31/05/2024"
  ];
  if (!patterns.some(p => p.test(dateStr.trim()))) {
    return { valid: false, error: 'Enter a valid date (e.g. 31 May 2024)' };
  }
  return { valid: true };
}

// ── Reminder ───────────────────────────────────────────────────────
export function validateReminderTitle(title: string): ValidationResult {
  if (!title.trim()) return { valid: false, error: 'Reminder title is required' };
  if (title.trim().length > 80) return { valid: false, error: 'Title is too long (max 80 characters)' };
  return { valid: true };
}
