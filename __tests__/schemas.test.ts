import {loginSchema, registerSchema} from '../src/features/auth/schemas';

describe('loginSchema', () => {
  it('accepts valid login credentials and trims surrounding spaces in username', () => {
    const result = loginSchema.safeParse({
      username: '  emilys  ',
      password: 'emilyspass',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        username: 'emilys',
        password: 'emilyspass',
      });
    }
  });

  it('rejects an empty or too-short username', () => {
    const emptyResult = loginSchema.safeParse({username: '   ', password: 'password123'});
    expect(emptyResult.success).toBe(false);
    if (!emptyResult.success) {
      expect(emptyResult.error.issues[0]?.message).toBe('Username is required');
    }

    const shortResult = loginSchema.safeParse({username: 'ab', password: 'password123'});
    expect(shortResult.success).toBe(false);
    if (!shortResult.success) {
      expect(shortResult.error.issues[0]?.message).toBe(
        'Username must be at least 3 characters',
      );
    }
  });

  it('rejects a password shorter than 6 characters or missing', () => {
    const missingResult = loginSchema.safeParse({username: 'emilys', password: ''});
    expect(missingResult.success).toBe(false);
    if (!missingResult.success) {
      expect(missingResult.error.issues[0]?.message).toBe('Password is required');
    }

    const shortResult = loginSchema.safeParse({username: 'emilys', password: '12345'});
    expect(shortResult.success).toBe(false);
    if (!shortResult.success) {
      expect(shortResult.error.issues[0]?.message).toBe(
        'Password must be at least 6 characters',
      );
    }
  });
});

describe('registerSchema', () => {
  const validInput = {
    firstName: '  Jane ',
    lastName: ' Doe ',
    email: ' jane.doe@example.com ',
    username: ' jane_doe_42 ',
    password: 'Password123',
    confirmPassword: 'Password123',
  };

  it('accepts valid registration data and trims text fields', () => {
    const result = registerSchema.safeParse(validInput);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.firstName).toBe('Jane');
      expect(result.data.lastName).toBe('Doe');
      expect(result.data.email).toBe('jane.doe@example.com');
      expect(result.data.username).toBe('jane_doe_42');
    }
  });

  it('rejects invalid email addresses', () => {
    const result = registerSchema.safeParse({
      ...validInput,
      email: 'not-an-email',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(issue => issue.path.includes('email'))).toBe(true);
    }
  });

  it('rejects invalid username characters', () => {
    const specialChars = registerSchema.safeParse({
      ...validInput,
      username: 'jane-doe!',
    });
    expect(specialChars.success).toBe(false);
    if (!specialChars.success) {
      expect(specialChars.error.issues[0]?.message).toBe(
        'Username can only contain letters, numbers and underscores',
      );
    }
  });

  it.each([
    ['firstName', '   '],
    ['lastName', ''],
    ['firstName', 'a'.repeat(51)],
    ['lastName', 'a'.repeat(51)],
    ['username', 'a'.repeat(31)],
    ['confirmPassword', ''],
  ])('rejects invalid %s values on the corresponding field', (field, value) => {
    const result = registerSchema.safeParse({...validInput, [field]: value});
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(issue => issue.path.includes(field))).toBe(true);
    }
  });

  it('accepts the username, name, and password length boundaries', () => {
    expect(registerSchema.safeParse({
      ...validInput,
      firstName: 'a'.repeat(50),
      lastName: 'b'.repeat(50),
      username: 'u'.repeat(30),
      password: '12345678',
      confirmPassword: '12345678',
    }).success).toBe(true);
  });

  it('rejects mismatched passwords on the confirmPassword path', () => {
    const result = registerSchema.safeParse({
      ...validInput,
      confirmPassword: 'DifferentPassword1',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const mismatchIssue = result.error.issues.find(issue =>
        issue.path.includes('confirmPassword'),
      );
      expect(mismatchIssue?.message).toBe('Passwords do not match');
    }
  });

  it('rejects passwords shorter than 8 characters', () => {
    const result = registerSchema.safeParse({
      ...validInput,
      password: 'short',
      confirmPassword: 'short',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const passwordIssue = result.error.issues.find(issue =>
        issue.path.includes('password'),
      );
      expect(passwordIssue?.message).toBe('Password must be at least 8 characters');
    }
  });
});
