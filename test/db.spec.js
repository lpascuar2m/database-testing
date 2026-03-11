const sequelize = require("../src/db/sequelize");
const {
  createTable,
  dropTable,
  insertUser,
  selectAllUsers,
  selectUserById,
  updateUserById,
  deleteUserById,
} = require("../src/service/user.service");

describe("Database Connection Tests", () => {
  afterEach(async () => {
    await dropTable();
  });

  afterAll(async () => {
    if (sequelize) {
      await sequelize.close();
    }
  });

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

  describe("User CRUD Operations", () => {
    beforeEach(async () => {
      await createTable();
    });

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

    test("should retrieve all users from the database", async () => {
      await insertUser({
        name: "John Doe",
        email: "john.doe@example.com",
        password: "password123",
      });

      await insertUser({
        name: "Jane Smith",
        email: "jane.smith@example.com",
        password: "password456",
      });

      const users = await selectAllUsers();

      expect(users).toHaveLength(2);
      expect(users.map((u) => u.email)).toEqual(
        expect.arrayContaining([
          "john.doe@example.com",
          "jane.smith@example.com",
        ])
      );
    });

    test("should select a user by their ID", async () => {
      const userData = {
        name: "John Doe",
        email: "john.doe@example.com",
        password: "password123",
      };

      const insertedUser = await insertUser(userData);
      const retrievedUser = await selectUserById(insertedUser.id);

      expect(retrievedUser).toBeDefined();
      expect(retrievedUser.id).toBe(insertedUser.id);
      expect(retrievedUser.email).toBe(userData.email);
      expect(retrievedUser.name).toBe(userData.name);
    });

    test("should update an existing user", async () => {
      const userData = {
        name: "John Doe",
        email: "john.doe@example.com",
        password: "password123",
      };

      const insertedUser = await insertUser(userData);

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

    test("should delete a user by their ID", async () => {
      const userData = {
        name: "John Doe",
        email: "john.doe@example.com",
        password: "password123",
      };

      const insertedUser = await insertUser(userData);
      await deleteUserById(insertedUser.id);

      const deletedUser = await selectUserById(insertedUser.id);
      const users = await selectAllUsers();

      expect(deletedUser).toBeNull();
      expect(users).toHaveLength(0);
    });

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
  });
});
