# Quick Start - Testing Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies

```bash
npm install
```

This installs:
- `sequelize` - Database ORM
- `bcrypt` - Password hashing
- `dotenv` - Environment configuration
- `jest` - Testing framework

---

### Step 2: Set Up MySQL Database

**Option A: Using MySQL Command Line**
```bash
mysql -u root -p
```

Then run:
```sql
CREATE DATABASE db_test;
SHOW DATABASES;
EXIT;
```

**Option B: Using MySQL Workbench or phpMyAdmin**
1. Open your MySQL client
2. Create new database named `db_test`
3. Note your credentials for next step

---

### Step 3: Configure Environment Variables

Create `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
DB_HOST=localhost
DB_PORT=3300
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=db_test
DB_DIALECT=mysql
SALT_ROUNDS=10
```

**⚠️ Important:** Make sure `DB_NAME` matches the database you created!

---

### Step 4: Verify Setup

Test that everything works:

```bash
npm start
```

**Expected Output:**
```
Executing (default): SELECT 1 + 1 AS solution
Connection has been established successfully.
```

If you see this, you're ready to test! ✅

Press `Ctrl+C` to stop.

---

### Step 5: Run Tests

```bash
npm test
```

**Expected Output:**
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

🎉 **Congratulations!** Your tests are running!

---

## 📋 What You Can Do Now

### Run All Tests
```bash
npm test
```

### Run with Coverage Report
```bash
npm test -- --coverage
```

Then open the report:
```bash
# Windows
start coverage/index.html

# Mac/Linux
open coverage/index.html
```

### Run Specific Test
```bash
# Run tests matching "insert"
npm test -- -t "should insert"

# Run tests matching "delete"
npm test -- -t "should delete"
```

### Watch Mode (Re-runs on File Changes)
```bash
npm test -- --watch
```

---

## 🔍 Understanding the Tests

The test suite (`test/db.spec.js`) covers:

### 1. Database Connectivity (2 tests)
- Can connect to MySQL
- Can create tables

### 2. CRUD Operations (7 tests)
- **Create**: Insert new user
- **Read**: Select all users
- **Read**: Select user by ID
- **Update**: Modify existing user
- **Delete**: Remove user

### 3. Error Handling (2 tests)
- Update non-existent user fails gracefully
- Delete non-existent user fails gracefully

---

## 🐛 Troubleshooting

### Problem: "No database selected" error

**Solution:**
1. Check `.env` file exists
2. Verify `DB_NAME=db_test` matches your database name
3. Ensure database exists: `SHOW DATABASES;`

---

### Problem: "Connection refused" error

**Solution:**
1. Make sure MySQL is running:
   ```bash
   # Windows
   net start MySQL80
   
   # Mac
   brew services list
   
   # Linux
   sudo systemctl status mysql
   ```

2. Verify port in `.env`:
   ```env
   DB_PORT=3306  # Default MySQL port
   ```

---

### Problem: Tests fail immediately

**Solution:**
Check your database credentials:
```bash
# Test connection manually
mysql -u root -p -D db_test
```

If this fails, fix your `.env` credentials.

---

### Problem: bcrypt installation errors

**Solution:**
```bash
# Rebuild bcrypt
npm rebuild bcrypt

# Or reinstall everything
rm -rf node_modules package-lock.json
npm install
```

---

## 📖 Next Steps

### Learn More About the Tests
See [TESTING_GUIDE.md](TESTING_GUIDE.md) for comprehensive documentation.

### See Additional Examples
Check out `test/additional-tests.example.js` for more testing patterns:
- Input validation tests
- Data integrity tests
- Edge case tests
- Performance tests

### Modify and Experiment
1. Try adding a new test
2. Change existing tests to understand behavior
3. Break something intentionally to see error messages
4. Add console.log statements to debug

---

## 💡 Tips for Success

### 1. Keep Database Clean
Tests automatically clean up after themselves, but if something goes wrong:
```sql
-- Reset database
DROP DATABASE IF EXISTS db_test;
CREATE DATABASE db_test;
```

### 2. Use Descriptive Test Names
```javascript
// ✅ Good
test('should insert a new user into the database', async () => {});

// ❌ Bad
test('user test', async () => {});
```

### 3. Test One Thing Per Test
```javascript
// ✅ Good
test('should insert user', async () => {});
test('should update user', async () => {});

// ❌ Bad
test('should insert and update and delete', async () => {});
```

### 4. Use beforeEach/afterEach Hooks
```javascript
beforeEach(async () => {
  await createTable();  // Fresh state
});

afterEach(async () => {
  await dropTable();    // Clean up
});
```

---

## 🎯 Common Commands Reference

| Command | Description |
|---------|-------------|
| `npm test` | Run all tests |
| `npm test -- --coverage` | Generate coverage report |
| `npm test -- -t "pattern"` | Run tests matching pattern |
| `npm test -- --verbose` | Detailed output |
| `npm test -- --watch` | Watch mode |
| `npm start` | Start application (tests DB connection) |

---

## 📞 Need Help?

1. **Check [README.md](README.md)** - Project overview
2. **Read [TESTING_GUIDE.md](TESTING_GUIDE.md)** - Detailed testing documentation
3. **Review test files** - See actual test code
4. **Check Jest docs** - https://jestjs.io/docs/getting-started

---

*Happy Testing! 🧪✅*
