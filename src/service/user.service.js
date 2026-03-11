const Users = require("../model/user.model");
const bcrypt = require("bcrypt");

const createTable = async () => {
  try {
    await Users.sync({ force: true });
    console.log("Users table created successfully");
    return true;
  } catch (err) {
    console.error(
      "Error creating users table:",
      err instanceof Error ? err.message : err
    );
    throw err;
  }
};

const dropTable = async () => {
  try {
    await Users.drop();
    console.log("Users table dropped successfully");
    return true;
  } catch (err) {
    console.error(
      "Error dropping users table:",
      err instanceof Error ? err.message : err
    );
    throw err;
  }
};

const insertUser = async (user) => {
  const { name, email, password } = user;
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  try {
    const newUser = await Users.create({
      name,
      email,
      password: hashedPassword,
    });
    console.log("User inserted successfully");
    return newUser;
  } catch (err) {
    console.error(
      "Error inserting user:",
      err instanceof Error ? err.message : err
    );
    throw err;
  }
};

const selectAllUsers = async () => {
  try {
    const users = await Users.findAll();
    console.log("Users selected successfully");
    return users;
  } catch (err) {
    console.error(
      "Error selecting users:",
      err instanceof Error ? err.message : err
    );
    throw err;
  }
};

const selectUserById = async (id) => {
  try {
    const user = await Users.findByPk(id);
    console.log("User selected successfully");
    return user;
  } catch (err) {
    console.error(
      "Error selecting user:",
      err instanceof Error ? err.message : err
    );
    throw err;
  }
};

const updateUserById = async (id, user) => {
  const { name, email, password } = user;
  try {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    const [updated] = await Users.update(
      { name, email, password: hashedPassword },
      { where: { id } }
    );
    
    if (updated === 0) {
      throw new Error("User not found");
    }
    
    const updatedUser = await Users.findByPk(id);
    console.log("User updated successfully");
    return updatedUser;
  } catch (err) {
    console.error(
      "Error updating user:",
      err instanceof Error ? err.message : err
    );
    throw err;
  }
};

const deleteUserById = async (id) => {
  try {
    const deleted = await Users.destroy({
      where: { id },
    });
    
    if (deleted === 0) {
      throw new Error("User not found");
    }
    
    console.log("User deleted successfully");
    return deleted;
  } catch (err) {
    console.error(
      "Error deleting user:",
      err instanceof Error ? err.message : err
    );
    throw err;
  }
};

module.exports = {
  createTable,
  dropTable,
  insertUser,
  selectAllUsers,
  selectUserById,
  updateUserById,
  deleteUserById,
};
