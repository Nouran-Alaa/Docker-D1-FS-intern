const fs = require("fs");

const [, , action] = process.argv;

const addUser = (args) => {
  const [, , , name, age] = args;
  const fileContentString = fs.readFileSync("./users.json", "utf-8");
  const users = JSON.parse(fileContentString);
  const id = Date.now();
  users.push({ id, name, age });
  const usersStringfied = JSON.stringify(users);
  fs.writeFileSync("./users.json", usersStringfied);
  console.log(`User added with id: ${id}`);
};

const listUsers = () => {
  const fileContentString = fs.readFileSync("./users.json", "utf-8");
  const users = JSON.parse(fileContentString);
  console.log("Users:");
  users.forEach((user) => {
    console.log(`ID: ${user.id}, Name: ${user.name}, Age: ${user.age}`);
  });
};

const deleteUser = (args) => {
  const [, , , id] = args;
  const fileContentString = fs.readFileSync("./users.json", "utf-8");
  const users = JSON.parse(fileContentString);
  const filteredUsers = users.filter((user) => user.id !== +id);
  fs.writeFileSync("./users.json", JSON.stringify(filteredUsers));
  console.log(`User with ID ${id} deleted.`);
};

const editUser = (args) => {
  const [, , , id, newName, newAge] = args;
  const fileContentString = fs.readFileSync("./users.json", "utf-8");
  const users = JSON.parse(fileContentString);

  const userIndex = users.findIndex((user) => user.id === +id);
  if (userIndex === -1) {
    console.log(`User is not found`);
    return;
  }

  if (newName) users[userIndex].name = newName;
  if (newAge) users[userIndex].age = newAge;

  fs.writeFileSync("./users.json", JSON.stringify(users));
  console.log(`User is updated.`);
};

if (action === "add") {
  addUser(process.argv);
} else if (action === "list") {
  listUsers();
} else if (action === "delete") {
  deleteUser(process.argv);
} else if (action === "edit") {
  editUser(process.argv);
} else {
  throw new Error("Invalid action");
}
