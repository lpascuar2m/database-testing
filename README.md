# DB Test Project

A Node.js backend service **demonstrating comprehensive database testing practices** using Sequelize ORM with MySQL, featuring user management with secure password hashing (bcrypt) and extensive Jest test coverage.

## 🎯 Project Purpose

This project serves as a **practical demonstration of database testing methodologies**, showcasing:
- Integration testing patterns for database operations
- CRUD operation testing with real database interactions
- Test isolation and cleanup strategies
- Error scenario testing for database failures
- Best practices for testing database-driven applications

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [API Reference](#api-reference)
- [Testing](#testing)
- [Database Schema](#database-schema)
- [Security](#security)
- [Troubleshooting](#troubleshooting)
- [Development](#development)
- [Additional Resources](#additional-resources)

---

## ✨ Features

### Testing Features
- **Comprehensive Test Suite**: 9 test cases covering all CRUD operations
- **Integration Testing**: Real database interactions (not mocked)
- **Test Isolation**: Database recreation before each test for clean state
- **Error Scenario Testing**: Tests for edge cases and failure modes
- **Automated Cleanup**: Proper teardown after tests complete
- **Coverage Reporting**: Detailed test coverage metrics

---

## 🛠️ Tech Stack

### Application Features
- **User CRUD Operations**: Complete create, read, update, delete functionality
- **Secure Password Hashing**: bcrypt with configurable salt rounds
- **MySQL Database**: Full ORM support via Sequelize
- **Connection Pooling**: Optimized database connections
- **Environment Configuration**: Secure management of sensitive data
- **Error Handling**: Robust error handling throughout the application

### Development Tools
- TypeScript definitions (@types/node)
- Coverage reporting (Istanbul via Jest)

---

## 📁 Project Structure

```
db-test-project/
├── src/
│   ├── db/
│   │   └── sequelize.js          # Database connection & configuration
│   ├── model/
│   │   └── user.model.js         # User schema definition
│   └── service/
│       └── user.service.js       # Business logic & CRUD operations
├── test/
│   └── db.spec.js                # Comprehensive test suite
├── coverage/                     # Test coverage reports (generated)
├── .env                          # Environment configuration
├── .env.example                  # Example environment file
├── package.json                  # Dependencies & scripts
└── jest.config.js                # Test configuration
```

### Component Responsibilities

**`src/db/sequelize.js`**
- Establishes MySQL database connection
- Configures connection pooling
- Exports Sequelize instance for models
- Auto-authenticates on import

**`src/model/user.model.js`**
- Defines User schema (id, name, email, password, timestamps)
- Configures table options
- Exports User model for services

**`src/service/user.service.js`**
- Implements business logic
- Provides CRUD operations:
  - `createTable()` - Create/recreate Users table
  - `dropTable()` - Remove Users table
  - `insertUser(userData)` - Create new user with hashed password
  - `selectAllUsers()` - Retrieve all users
  - `selectUserById(id)` - Find user by ID
  - `updateUserById(id, userData)` - Update user data
  - `deleteUserById(id)` - Remove user

**`test/db.spec.js`**
- **Primary Focus**: Integration tests for database operations
- Test Structure:
  - Database connectivity tests (connection establishment, table creation)
  - CRUD operation tests (create, read, update, delete)
  - Error scenario tests (non-existent user updates/deletions)
- Test Patterns:
  - beforeEach/afterEach hooks for test isolation
  - Real database interactions (no mocking)
  - State verification (checking actual database content)
  - Descriptive test names following best practices

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher)
- **npm** (comes with Node.js)
- **MySQL Server** (v8.0 or higher)

### Verify Installation

```bash
node --version
npm --version
mysql --version
```

---

## 🚀 Installation

### 1. Clone or Navigate to Project

```bash
cd path/to/db-test-project
```

### 2. Install Dependencies

```bash
npm install
```

This installs:
- Production dependencies: sequelize, bcrypt, dotenv
- Development dependencies: jest, @types/node

### 3. Set Up MySQL Database

```sql
-- Login to MySQL
mysql -u root -p

-- Create database
CREATE DATABASE db_test;

-- Verify creation
SHOW DATABASES;
```

### 4. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
DB_HOST=localhost
DB_PORT=3300
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=db_test
DB_DIALECT=mysql
SALT_ROUNDS=10
```

---

## ⚙️ Configuration

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DB_HOST` | Yes | `localhost` | MySQL server host |
| `DB_PORT` | Yes | `3306` | MySQL server port |
| `DB_USER` | Yes | - | MySQL username |
| `DB_PASSWORD` | Yes | - | MySQL password |
| `DB_NAME` | Yes | - | Database name |
| `DB_DIALECT` | Yes | `mysql` | Database type |
| `SALT_ROUNDS` | No | `10` | Bcrypt salt rounds |

### Connection Pool Settings

Default pool configuration in `sequelize.js`:

```javascript
pool: {
  max: 5,        // Maximum connections
  min: 0,        // Minimum connections
  acquire: 30000,// Max time to wait for connection (ms)
  idle: 10000    // Close idle connections after (ms)
}
```

---

## 🎯 Usage

### Start the Application

```bash
npm start
```

This will:
1. Load environment variables from `.env`
2. Create Sequelize instance with connection pool
3. Attempt database authentication
4. Log connection status

**Expected Output:**
```
Executing (default): SELECT 1 + 1 AS solution
Connection has been established successfully.
```

### Manual Database Operations

Create a script `example.js`:

```javascript
const userService = require('./src/service/user.service');

async function main() {
  try {
    // Create table
    await userService.createTable();
    
    // Insert user
    const user = await userService.insertUser({
      name: 'Alice Johnson',
      email: 'alice@example.com',
      password: 'securePassword123'
    });
    
    console.log('User created:', user);
    
    // Get all users
    const allUsers = await userService.selectAllUsers();
    console.log('All users:', allUsers);
    
    // Cleanup
    await userService.dropTable();
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

main();
```

Run it:

```bash
node example.js
```

---

## 📖 API Reference

### Service Functions

#### `createTable()`

Creates or recreates the Users table.

```javascript
await userService.createTable();
// Returns: true
```

#### `insertUser(userData)`

Creates a new user with hashed password.

**Parameters:**
- `userData` (Object): User information
  - `name` (string): User's full name
  - `email` (string): User's email address
  - `password` (string): Plain text password (will be hashed)

**Returns:** Promise resolving to created user object

```javascript
const user = await insertUser({
  name: 'John Doe',
  email: 'john@example.com',
  password: 'password123'
});

console.log(user);
// {
//   id: 1,
//   name: 'John Doe',
//   email: 'john@example.com',
//   password: '$2b$10$...', // Hashed password
//   created_at: 2026-03-11T...,
//   updated_at: 2026-03-11T...
// }
```

#### `selectAllUsers()`

Retrieves all users from the database.

**Returns:** Promise resolving to array of user objects

```javascript
const users = await selectAllUsers();
console.log(users);
// [{ id: 1, name: 'John', ... }, { id: 2, name: 'Jane', ... }]
```

#### `selectUserById(id)`

Finds a user by their primary key ID.

**Parameters:**
- `id` (number): User's unique identifier

**Returns:** Promise resolving to user object or null

```javascript
const user = await selectUserById(1);
if (user) {
  console.log(`Found: ${user.name}`);
} else {
  console.log('User not found');
}
```

#### `updateUserById(id, userData)`

Updates an existing user's information.

**Parameters:**
- `id` (number): User ID to update
- `userData` (Object): New user data
  - `name` (string): New name
  - `email` (string): New email
  - `password` (string): New password (will be hashed)

**Returns:** Promise resolving to updated user object

**Throws:** Error if user not found

```javascript
try {
  const updated = await updateUserById(1, {
    name: 'John Updated',
    email: 'john.new@example.com',
    password: 'newPassword456'
  });
  console.log('Updated:', updated);
} catch (error) {
  console.error('Error:', error.message);
}
```

#### `deleteUserById(id)`

Removes a user from the database.

**Parameters:**
- `id` (number): User ID to delete

**Returns:** Promise resolving to number of deleted records (usually 1)

**Throws:** Error if user not found

```javascript
try {
  const result = await deleteUserById(1);
  console.log(`Deleted ${result} user(s)`);
} catch (error) {
  console.error('Error:', error.message);
}
```

#### `dropTable()`

Drops the Users table from the database.

```javascript
await userService.dropTable();
// Returns: true
```

---

## 🧪 Testing

This project's **primary focus** is demonstrating database testing best practices.

📖 **For comprehensive testing guidance, see [TESTING_GUIDE.md](TESTING_GUIDE.md)**

### Test Philosophy

✅ **Real Database Interactions**: Tests use actual MySQL database (not mocked)  
✅ **Test Isolation**: Each test runs with clean database state  
✅ **Comprehensive Coverage**: All CRUD operations tested  
✅ **Error Scenarios**: Edge cases and failure modes included  
✅ **State Verification**: Tests verify actual database content, not just return values

### Running Tests

#### Run All Tests
```bash
npm test
```

**Expected Output:**
```
PASS  test/db.spec.js
  Database Connection Tests
    Database Connectivity
      ✓ should establish successful database connection (XX ms)
      ✓ should create Users table successfully (XX ms)
    User CRUD Operations
      ✓ should insert a new user into the database (XXX ms)
      ✓ should retrieve all users from the database (XXX ms)
      ✓ should select a user by their ID (XX ms)
      ✓ should update an existing user (XXX ms)
      ✓ should delete a user by their ID (XX ms)
      ✓ should throw error when updating non-existent user (XX ms)
      ✓ should throw error when deleting non-existent user (XX ms)

Test Suites: 1 passed, 1 total
Tests:       9 passed, 9 total
Snapshots:   0 total
Time:        X.XXX s
```

### Testing Best Practices Demonstrated

This project showcases several database testing best practices:

#### ✅ 1. Use Real Database for Integration Tests
```javascript
// Tests interact with actual MySQL database
const insertedUser = await insertUser(userData);
expect(insertedUser.id).toBeDefined();
```
**Why**: Catches issues that mocking would miss (schema errors, constraints, etc.)

#### ✅ 2. Test Isolation
```javascript
beforeEach(() => createTable());  // Fresh state
afterEach(() => dropTable());     // Clean up
```
**Why**: Prevents tests from affecting each other

#### ✅ 3. Verify Database State
```javascript
// Don't just check return value - verify actual database content
const users = await selectAllUsers();
expect(users).toHaveLength(1);  // Actual DB query
```
**Why**: Ensures operations actually persisted data

#### ✅ 4. Test Error Scenarios
```javascript
await expect(updateUserById(99999, updatedData))
  .rejects.toThrow("User not found");
```
**Why**: Validates graceful error handling

#### ✅ 5. Descriptive Test Names
```javascript
test('should insert a new user into the database', async () => {
  // Clear intent
});
```
**Why**: Tests serve as documentation

#### ✅ 6. Proper Resource Cleanup
```javascript
afterAll(async () => {
  await sequelize.close();  // Release DB connection
});
```
**Why**: Prevents resource leaks and hanging processes

### Generating Coverage Reports

To see which code is covered by tests:

```bash
npm test -- --coverage
```

Then open the HTML report:
```bash
# Windows
start coverage/index.html

# Linux/Mac
open coverage/index.html
```

**Coverage Metrics:**
- **Statements**: Percentage of code statements executed
- **Branches**: Percentage of conditional branches tested
- **Functions**: Percentage of functions called
- **Lines**: Percentage of lines executed

**Target Coverage:** This project aims for >90% code coverage across all service functions.

### Test Categories

#### 1. Database Connectivity Tests
Tests that verify the database connection and setup:

- **✓ should establish successful database connection**
  - Validates Sequelize can connect to MySQL
  - Executes simple query (SELECT 1 + 1)
  - Verifies connection is operational

- **✓ should create Users table successfully**
  - Tests table creation via `Users.sync({ force: true })`
  - Verifies schema is properly defined
  - Confirms table exists in database

#### 2. User CRUD Operation Tests
Tests for all Create, Read, Update, Delete operations:

- **✓ should insert a new user into the database**
  - Creates user with hashed password
  - Verifies returned user object properties
  - Checks database actually contains the user

- **✓ should retrieve all users from the database**
  - Inserts multiple users
  - Retrieves all records
  - Verifies count and data integrity

- **✓ should select a user by their ID**
  - Creates user, then retrieves by primary key
  - Verifies all fields match original data
  - Tests `findByPk()` functionality

- **✓ should update an existing user**
  - Updates name, email, and password
  - Verifies changes persist in database
  - Confirms password re-hashing works correctly

- **✓ should delete a user by their ID**
  - Removes user from database
  - Verifies deletion by attempting retrieval
  - Confirms user count is zero

- **✓ should throw error when updating non-existent user**
  - Attempts update with invalid ID (99999)
  - Verifies proper error throwing
  - Tests error message accuracy

- **✓ should throw error when deleting non-existent user**
  - Attempts deletion of non-existent record
  - Validates error handling
  - Ensures graceful failure

#### Test Lifecycle Hooks

The test suite uses Jest lifecycle hooks to ensure proper test isolation:

```javascript
beforeEach(async () => {
  // Recreate table before each CRUD test
  // This ensures clean database state
  await createTable();
});

afterEach(async () => {
  // Drop table after each test for isolation
  // Prevents test interference
  await dropTable();
});

afterAll(async () => {
  // Close database connection after all tests
  // Clean resource management
  await sequelize.close();
});
```

**Why This Matters:**
- Each test starts with empty Users table
- Tests don't depend on each other's data
- Failures don't cascade to subsequent tests
- Database returns to clean state after each test

---

## 🗄️ Database Schema

### Users Table

```sql
CREATE TABLE Users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Field Specifications

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO INCREMENT | Unique identifier |
| `name` | STRING(255) | NOT NULL | User's full name |
| `email` | STRING(255) | NOT NULL | User's email address |
| `password` | STRING(255) | NOT NULL | Bcrypt-hashed password |
| `created_at` | DATETIME | DEFAULT NOW | Record creation timestamp |
| `updated_at` | DATETIME | DEFAULT NOW | Last update timestamp |

### Model Configuration Notes

⚠️ **Important**: The model uses `timestamps: false` but manually defines `created_at` and `updated_at`. This is inconsistent and should be fixed by either:

**Option 1: Enable automatic timestamps**
```javascript
{
  tableName: "Users",
  timestamps: true  // Enable automatic timestamp management
}
```

**Option 2: Remove manual timestamp fields**
```javascript
{
  tableName: "Users",
  timestamps: false
  // Remove created_at and updated_at from model definition
}
```

---

## 🔒 Security

### Implemented Security Measures

✅ **Password Hashing**
- All passwords hashed with bcrypt (10 salt rounds by default)
- Plain text passwords never stored
- Salt rounds configurable via `SALT_ROUNDS` environment variable

✅ **SQL Injection Prevention**
- Sequelize uses parameterized queries by default
- No string concatenation in SQL queries

✅ **Environment Variables**
- Sensitive configuration stored in `.env`
- `.env` should be in `.gitignore` (not committed to version control)

### Security Recommendations

🔶 **Add Input Validation**
```javascript
// Validate email format
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Validate password strength
const isStrongPassword = (password) => password.length >= 8;
```

🔶 **Rate Limiting**
- Add rate limiting for login attempts (if authentication endpoints added)
- Use packages like `express-rate-limit`

🔶 **HTTPS**
- Always use encrypted connections in production
- Configure SSL/TLS for MySQL connections

🔶 **Regular Audits**
```bash
npm audit
npm audit fix
```

---

## 🐛 Troubleshooting

### Common Issues

#### "No database selected" error

**Cause:** Missing or incorrect `.env` configuration

**Solution:**
1. Verify `.env` file exists
2. Check `DB_NAME=db_test` matches your database name
3. Ensure database exists: `CREATE DATABASE db_test;`

#### Tests fail on first run

**Cause:** Database doesn't exist

**Solution:**
```sql
CREATE DATABASE db_test;
```

#### Connection refused

**Cause:** MySQL not running or wrong port

**Solution:**
1. Check MySQL service: `sudo systemctl status mysql`
2. Verify `DB_PORT` in `.env` matches MySQL port
3. Try connecting manually: `mysql -u root -p -P 3300`

#### bcrypt installation errors

**Cause:** Native module compilation issues

**Solution:**
```bash
npm rebuild bcrypt
# Or
rm -rf node_modules
npm install
```

#### "User not found" during tests

**Cause:** Expected behavior - tests verify error handling

**Solution:** No action needed - this is correct test behavior

### Debug Mode

Enable detailed logging in `sequelize.js`:

```javascript
const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  // ... other config ...
  logging: console.log,  // Set to false to disable
});
```

---

## 👨‍💻 Development

### Adding New Features

#### 1. Add a New Model

Create `src/model/product.model.js`:

```javascript
const sequelize = require('../db/sequelize');
const { DataTypes } = require('sequelize');

const Products = sequelize.define('Products', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  }
}, {
  tableName: 'Products',
  timestamps: true
});

module.exports = Products;
```

#### 2. Add Service Functions

Create `src/service/product.service.js`:

```javascript
const Products = require('../model/product.model');

const createProduct = async (productData) => {
  try {
    return await Products.create(productData);
  } catch (err) {
    console.error('Error creating product:', err.message);
    throw err;
  }
};

module.exports = {
  createProduct
};
```

#### 3. Add Tests

Create `test/product.spec.js`:

```javascript
const { createProduct } = require('../src/service/product.service');

describe('Product Service', () => {
  it('should create a new product', async () => {
    const product = await createProduct({
      name: 'Test Product',
      price: 9.99
    });
    
    expect(product).toBeDefined();
    expect(product.name).toBe('Test Product');
  });
});
```

### Code Style Guidelines

- **Variables/Functions**: camelCase (`insertUser`, `userData`)
- **Classes/Models**: PascalCase (`Users`, `Products`)
- **Constants**: UPPER_SNAKE_CASE (`SALT_ROUNDS`, `DB_HOST`)
- **Files**: lowercase with hyphens (`user.service.js`)
- **Tests**: descriptive names with `.spec.js` extension

### Commit Message Format

```
feat: add user update functionality
fix: resolve database connection issue
docs: update README with troubleshooting section
test: add tests for delete operation
refactor: improve error handling in service layer
```

---

## 📊 Performance Considerations

### Connection Pool Tuning

For production environments, adjust pool settings:

```javascript
pool: {
  max: 20,              // Increase for high traffic
  min: 5,               // Keep warm connections
  acquire: 60000,       // Wait longer for connection
  idle: 30000           // Close idle faster
}
```

### Query Optimization

Use eager loading to avoid N+1 queries:

```javascript
// Bad: N+1 problem
const users = await Users.findAll();
for (const user of users) {
  const posts = await Posts.findAll({ where: { userId: user.id } });
}

// Good: Eager loading
const users = await Users.findAll({
  include: [{ model: Posts, as: 'posts' }]
});
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Before Submitting PR

- [ ] All tests pass: `npm test`
- [ ] Code coverage maintained or improved
- [ ] No ESLint errors (if configured)
- [ ] Documentation updated
- [ ] Security audit passed: `npm audit`

---

## 📝 License

ISC

---

## 🔗 Additional Resources

### Project Documentation
- **[QUICKSTART.md](QUICKSTART.md)** - Get started in 5 minutes
- **[TESTING_GUIDE.md](TESTING_GUIDE.md)** - Comprehensive testing guide with best practices
- **[test/additional-tests.example.js](test/additional-tests.example.js)** - Example test patterns

### External Links
- [Sequelize Documentation](https://sequelize.org/)
- [bcrypt Documentation](https://github.com/kelektiv/node.bcrypt.js)
- [Jest Documentation](https://jestjs.io/)
- [MySQL Documentation](https://dev.mysql.com/doc/)

---

## 📞 Support

For issues and questions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review test files for usage examples
3. Consult Sequelize and bcrypt documentation
4. Open an issue in the repository

---

*Last Updated: March 11, 2026*
