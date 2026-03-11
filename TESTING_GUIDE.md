# Database Testing Guide

## Overview

This project demonstrates **comprehensive database testing best practices** using Jest, Sequelize ORM, and MySQL. The test suite serves as a practical example of how to test database-driven applications effectively.

---

## 🎯 Testing Philosophy

### Core Principles

1. **Real Database Interactions**: Tests use actual MySQL database (not mocked)
2. **Test Isolation**: Each test runs with clean database state
3. **Comprehensive Coverage**: All CRUD operations tested
4. **Error Scenarios**: Edge cases and failure modes included
5. **State Verification**: Tests verify actual database content

### Why Real Database Over Mocking?

✅ **Catches Schema Errors**: Mocks can't detect mismatches between code and database schema  
✅ **Tests ORM Configuration**: Validates Sequelize model definitions work correctly  
✅ **Verifies Constraints**: Database-level constraints are actually enforced  
✅ **Integration Confidence**: Proves all components work together  

⚠️ **Trade-off**: Slower than mocks, but higher confidence in correctness

---

## 📋 Test Suite Structure

### File Organization

```
test/
└── db.spec.js              # Main test suite
```

### Test Categories

#### 1. Database Connectivity Tests (2 tests)

Tests that verify the foundation is working:

```javascript
describe("Database Connectivity", () => {
  test("should establish successful database connection", async () => {
    const result = await sequelize.query("SELECT 1 + 1 AS solution");
    expect(result).toBeDefined();
    expect(result[0]).toBeDefined();
  });

  test("should create Users table successfully", async () => {
    const result = await createTable();
    expect(result).toBe(true);
  });
});
```

**What's Tested:**
- Sequelize can connect to MySQL
- Simple queries execute successfully
- Table creation works via `Users.sync({ force: true })`

---

#### 2. CRUD Operation Tests (7 tests)

Complete coverage of Create, Read, Update, Delete:

**Create (Insert)**
```javascript
test("should insert a new user into the database", async () => {
  const userData = {
    name: "John Doe",
    email: "john.doe@example.com",
    password: "password123",
  };

  const insertedUser = await insertUser(userData);

  expect(insertedUser).toBeDefined();
  expect(insertedUser.name).toBe(userData.name);
  expect(insertedUser.email).toBe(userData.email);
  expect(insertedUser.id).toBeDefined();

  const users = await selectAllUsers();
  expect(users).toHaveLength(1);
});
```

**Read (Select All)**
```javascript
test("should retrieve all users from the database", async () => {
  await insertUser({ name: "John", email: "john@example.com", password: "pass" });
  await insertUser({ name: "Jane", email: "jane@example.com", password: "pass" });

  const users = await selectAllUsers();

  expect(users).toHaveLength(2);
  expect(users.map((u) => u.email)).toEqual(
    expect.arrayContaining([
      "john@example.com",
      "jane@example.com",
    ])
  );
});
```

**Read (Select by ID)**
```javascript
test("should select a user by their ID", async () => {
  const insertedUser = await insertUser({
    name: "John Doe",
    email: "john@example.com",
    password: "password123",
  });
  
  const retrievedUser = await selectUserById(insertedUser.id);

  expect(retrievedUser).toBeDefined();
  expect(retrievedUser.id).toBe(insertedUser.id);
  expect(retrievedUser.email).toBe("john@example.com");
  expect(retrievedUser.name).toBe("John Doe");
});
```

**Update**
```javascript
test("should update an existing user", async () => {
  const insertedUser = await insertUser({
    name: "John Doe",
    email: "john@example.com",
    password: "password123",
  });

  const updatedData = {
    name: "Jane Doe",
    email: "jane.doe@example.com",
    password: "newpassword456",
  };

  const updatedUser = await updateUserById(insertedUser.id, updatedData);

  expect(updatedUser).toBeDefined();
  expect(updatedUser.name).toBe(updatedData.name);
  expect(updatedUser.email).toBe(updatedData.email);
});
```

**Delete**
```javascript
test("should delete a user by their ID", async () => {
  const insertedUser = await insertUser({
    name: "John Doe",
    email: "john@example.com",
    password: "password123",
  });
  
  await deleteUserById(insertedUser.id);

  const deletedUser = await selectUserById(insertedUser.id);
  const users = await selectAllUsers();

  expect(deletedUser).toBeNull();
  expect(users).toHaveLength(0);
});
```

---

#### 3. Error Handling Tests (2 tests)

Validates graceful failure scenarios:

```javascript
test("should throw error when updating non-existent user", async () => {
  const updatedData = {
    name: "Non Existent User",
    email: "nonexistent@example.com",
    password: "password123",
  };

  await expect(updateUserById(99999, updatedData)).rejects.toThrow(
    "User not found"
  );
});

test("should throw error when deleting non-existent user", async () => {
  await expect(deleteUserById(99999)).rejects.toThrow("User not found");
});
```

**What's Tested:**
- Proper error throwing for invalid operations
- Error messages are descriptive
- Application doesn't crash on bad input

---

## 🔧 Test Lifecycle Management

### Hooks Explained

```javascript
// Runs before EACH CRUD test
beforeEach(async () => {
  await createTable();  // Fresh table
});

// Runs after EACH CRUD test
afterEach(async () => {
  await dropTable();    // Clean up
});

// Runs after ALL tests complete
afterAll(async () => {
  await sequelize.close();  // Close connection
});
```

### Why This Pattern?

**beforeEach with createTable():**
- ✅ Ensures clean database state
- ✅ Removes data from previous test
- ✅ Tests don't interfere with each other
- ✅ Makes tests deterministic

**afterEach with dropTable():**
- ✅ Complete cleanup after each test
- ✅ No residual data
- ✅ Next test starts fresh

**afterAll with close():**
- ✅ Releases database connection
- ✅ Prevents hanging processes
- ✅ Jest can exit cleanly

### Test Execution Flow

```
┌─────────────────────────────────────┐
│  Test Suite Starts                  │
├─────────────────────────────────────┤
│  1. Database Connectivity Tests     │
│     - Test: Connect to DB           │
│     - Test: Create table            │
├─────────────────────────────────────┤
│  2. CRUD Operations Tests           │
│     ├─ beforeEach: createTable()    │
│     ├─ Test: Insert user            │
│     └─ afterEach: dropTable()       │
│                                     │
│     ├─ beforeEach: createTable()    │
│     ├─ Test: Select all users       │
│     └─ afterEach: dropTable()       │
│                                     │
│     ├─ beforeEach: createTable()    │
│     ├─ Test: Select by ID           │
│     └─ afterEach: dropTable()       │
│     ... (continues for all tests)   │
├─────────────────────────────────────┤
│  3. Cleanup                         │
│     - afterAll: close connection    │
└─────────────────────────────────────┘
```

---

## 🎓 Best Practices Demonstrated

### 1. Use Real Database for Integration Tests

```javascript
// ✅ GOOD: Real database interaction
const insertedUser = await insertUser(userData);
expect(insertedUser.id).toBeDefined();

// ❌ BAD: Mocking would miss schema issues
jest.mock('../src/model/user.model', () => ({
  create: jest.fn(() => ({ id: 1 }))
}));
```

**Why**: Catches issues mocks would miss:
- Schema mismatches
- Constraint violations
- ORM configuration errors
- Data type problems

---

### 2. Test Isolation

```javascript
// ✅ GOOD: Each test has clean state
beforeEach(() => createTable());
afterEach(() => dropTable());

// ❌ BAD: Tests share state
let sharedUser;

beforeAll(async () => {
  sharedUser = await insertUser({...});  // Used by multiple tests
});
```

**Why**: 
- Prevents test interference
- Makes failures easier to debug
- Tests can run in any order
- Failures don't cascade

---

### 3. Verify Database State

```javascript
// ✅ GOOD: Check actual database content
const insertedUser = await insertUser(userData);
const users = await selectAllUsers();  // Actual DB query
expect(users).toHaveLength(1);

// ❌ BAD: Only check return value
const result = await insertUser(userData);
expect(result.success).toBe(true);  // Doesn't verify DB state
```

**Why**: Ensures operations actually persisted data

---

### 4. Test Error Scenarios

```javascript
// ✅ GOOD: Test what happens when things go wrong
await expect(updateUserById(99999, data)).rejects.toThrow("User not found");

// ❌ BAD: Only test happy path
const updated = await updateUserById(1, data);
expect(updated).toBeDefined();
```

**Why**: Validates graceful error handling

---

### 5. Descriptive Test Names

```javascript
// ✅ GOOD: Clear what's being tested
test('should insert a new user into the database', async () => {...});
test('should throw error when updating non-existent user', async () => {...});

// ❌ BAD: Vague
test('user test', async () => {...});
test('it works', async () => {...});
```

**Why**: Tests serve as documentation

---

### 6. Proper Resource Cleanup

```javascript
// ✅ GOOD: Clean up resources
afterAll(async () => {
  await sequelize.close();
});

// ❌ BAD: Connection left open
// Jest hangs, can't exit
```

**Why**: Prevents resource leaks

---

## 📊 Running Tests

### Basic Commands

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test -- test/db.spec.js

# Run tests matching pattern
npm test -- -t "should insert"
```

### Expected Output

```
PASS  test/db.spec.js
  Database Connection Tests
    Database Connectivity
      ✓ should establish successful database connection (15 ms)
      ✓ should create Users table successfully (45 ms)
    User CRUD Operations
      ✓ should insert a new user into the database (120 ms)
      ✓ should retrieve all users from the database (85 ms)
      ✓ should select a user by their ID (65 ms)
      ✓ should update an existing user (110 ms)
      ✓ should delete a user by their ID (75 ms)
      ✓ should throw error when updating non-existent user (55 ms)
      ✓ should throw error when deleting non-existent user (45 ms)

Test Suites: 1 passed, 1 total
Tests:       9 passed, 9 total
Snapshots:   0 total
Time:        2.543 s
```

---

## 📈 Coverage Analysis

### Generate Coverage Report

```bash
npm test -- --coverage
```

This generates:
- `coverage/lcov-report/index.html` - Interactive HTML report
- `coverage/lcov.info` - Machine-readable format
- `coverage/clover.xml` - XML format for CI tools

### Coverage Goals

| Metric | Target | Current |
|--------|--------|---------|
| Statements | >90% | ~85% |
| Branches | >80% | ~75% |
| Functions | >90% | ~90% |
| Lines | >90% | ~85% |

### What to Cover

**Must Test (Critical Path):**
- ✅ All CRUD operations
- ✅ Error scenarios
- ✅ Database connectivity

**Nice to Test:**
- ⭕ Input validation
- ⭕ Edge cases (long strings, unicode)
- ⭕ Performance benchmarks
- ⭕ Concurrent operations

---

## 🚀 Advanced Testing Patterns

See `test/additional-tests.example.js` for examples of:

1. **Input Validation Tests**
   - Missing required fields
   - Invalid email format
   - Weak passwords

2. **Data Integrity Tests**
   - Special character preservation
   - Case sensitivity
   - Password hashing consistency

3. **Edge Case Tests**
   - Very long names
   - Unicode characters
   - Empty result sets
   - Multiple sequential operations

4. **Transaction Tests**
   - Rollback-based isolation
   - Transaction-scoped data

5. **Performance Tests**
   - Operation timing
   - Bulk insert efficiency

6. **Constraint Tests**
   - NOT NULL enforcement
   - Unique constraints
   - Foreign key relationships

7. **Async Error Handling**
   - Error propagation
   - Concurrent operation safety

---

## 🐛 Common Issues & Solutions

### Issue: Tests Fail with "No database selected"

**Solution:**
```bash
# 1. Check .env file exists
cat .env

# 2. Verify database exists
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS db_test;"

# 3. Ensure DB_NAME matches
# In .env: DB_NAME=db_test
```

---

### Issue: Tests Are Slow

**Solutions:**

1. **Use a local MySQL instance** (not remote server)
2. **Keep connection pool small** during tests:
   ```javascript
   pool: {
     max: 2,  // Reduce from 5
     min: 0,
     acquire: 10000,
     idle: 5000
   }
   ```
3. **Consider mocking bcrypt** (fastest):
   ```javascript
   jest.mock('bcrypt', () => ({
     hash: jest.fn((pwd) => Promise.resolve(`hashed_${pwd}`))
   }));
   ```

---

### Issue: Tests Don't Clean Up Properly

**Symptoms:**
- Data persists between tests
- Tests fail due to duplicate data
- Jest hangs after tests

**Solution:**
```javascript
// Ensure hooks are properly defined
beforeEach(async () => {
  await createTable();
});

afterEach(async () => {
  await dropTable();  // ← Don't forget this!
});

afterAll(async () => {
  await sequelize.close();  // ← Don't forget this either!
});
```

---

### Issue: Flaky Tests (Pass Sometimes, Fail Others)

**Common Causes:**
1. Tests depend on each other's data
2. Race conditions in async operations
3. Shared state between tests

**Solution:**
- Ensure `beforeEach` creates fresh state
- Don't use shared variables across tests
- Use `await` consistently
- Avoid `setTimeout` or race-prone patterns

---

## 🎯 Extending the Test Suite

### Adding New Tests

1. **Identify gap**: What's not tested?
2. **Follow naming convention**: `should [action] when [condition]`
3. **Use existing patterns**: Copy structure from existing tests
4. **Ensure isolation**: Add to appropriate describe block
5. **Verify independently**: Run single test first

### Example: Adding Validation Test

```javascript
describe("Input Validation", () => {
  beforeEach(async () => {
    await createTable();
  });

  afterEach(async () => {
    await dropTable();
  });

  test("should reject user with invalid email", async () => {
    const userData = {
      name: "Test User",
      email: "invalid-email",  // Missing @ and domain
      password: "password123"
    };

    await expect(insertUser(userData)).rejects.toThrow();
  });
});
```

---

## 📚 Additional Resources

### Documentation
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Sequelize Testing Guide](https://sequelize.org/master/manual/testing.html)
- [MySQL Documentation](https://dev.mysql.com/doc/)

### Books
- "Testing JavaScript Applications" by Lucas da Costa
- "The Art of Unit Testing" by Roy Osherove

### Articles
- [Integration Testing Best Practices](https://www.browserstack.com/guide/integration-testing)
- [Database Testing Patterns](https://martinfowler.com/articles/DbIntegration.html)

---

## ✅ Testing Checklist

Before considering your test suite complete:

- [ ] All CRUD operations covered
- [ ] Error scenarios tested
- [ ] Test isolation implemented
- [ ] Resource cleanup working
- [ ] Descriptive test names used
- [ ] Database state verified (not just return values)
- [ ] Edge cases considered
- [ ] Coverage >90%
- [ ] Tests run reliably (no flakiness)
- [ ] Tests execute in reasonable time (<10 seconds)

---

*This guide demonstrates production-ready database testing patterns. Apply these principles to your own projects!*
