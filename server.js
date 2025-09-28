const { Command } = require("commander");
const fs = require("fs");
const program = new Command();

program.name("user-cli").description("CLI to manage users").version("1.0.0");

const USERS_FILE = "./users.json";

const readUsers = () => {
  if (!fs.existsSync(USERS_FILE)) return [];
  const fileContent = fs.readFileSync(USERS_FILE, "utf-8");
  return fileContent ? JSON.parse(fileContent) : [];
};
const writeUsers = (users) => {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
};

// add user
program
  .command("add")
  .description("Add a user")
  .requiredOption("-n, --name <string>", "Name of the user")
  .requiredOption("-p, --position <string>", "Position of the user")
  .option("-a, --age <number>", "Age of the user", 20)
  .action((options) => {
    const users = readUsers();
    const id = Date.now();

    // validate age
    let parsedAge = Number(options.age);
    if (isNaN(parsedAge)) {
      console.warn(`Invalid age "${options.age}" passed. Defaulting to 20.`);
      parsedAge = 20;
    }

    users.push({
      id,
      name: options.name,
      position: options.position,
      age: parsedAge,
    });

    writeUsers(users);
    console.log(`User added with id: ${id}`);
  });

// list users
program
  .command("list")
  .description("List all users")
  .option("-f, --fields <items>", "Comma-separated list of fields to display")
  .action((options) => {
    const users = readUsers();
    if (users.length === 0) {
      console.log("No users found.");
      return;
    }

    if (options.fields) {
      const fields = options.fields.split(",");
      users.forEach((user) => {
        const projection = {};
        fields.forEach((f) => {
          if (user[f] !== undefined) projection[f] = user[f];
        });
        console.log(projection);
      });
    } else {
      users.forEach((user) =>
        console.log(
          `ID: ${user.id}, Name: ${user.name}, Position: ${user.position}, Age: ${user.age}`
        )
      );
    }
  });

// delete user
program
  .command("delete")
  .description("Delete user")
  .argument("<id>", "ID of the user")
  .action((id) => {
    const users = readUsers();
    const filtered = users.filter((user) => user.id !== +id);
    if (users.length === filtered.length) {
      console.log(`User not found.`);
    } else {
      writeUsers(filtered);
      console.log(`User deleted.`);
    }
  });

// edit user
program
  .command("edit")
  .description("Edit a user by ID")
  .argument("<id>", "ID of the user")
  .option("-n, --name <string>", "New name of the user")
  .option("-p, --position <string>", "New position of the user")
  .option("-a, --age <number>", "New age of the user")
  .action((id, options) => {
    const users = readUsers();
    const userIndex = users.findIndex((user) => user.id === +id);
    if (userIndex === -1) {
      console.log(`User not found.`);
      return;
    }
    // if (options.name) users[userIndex].name = options.name;
    // if (options.position) users[userIndex].position = options.position;
    // if (options.age) users[userIndex].age = Number(options.age);

    // Clone options and clean up
    const updates = { ...options };
    delete updates._optionValues; // commander internal
    delete updates._optionDefinitions; // commander internal

    if (updates.age !== undefined) {
      const parsed = Number(updates.age);
      updates.age = !isNaN(parsed) ? parsed : users[userIndex].age;
    }

    users[userIndex] = {
      ...users[userIndex],
      ...updates,
    };

    writeUsers(users);
    console.log(`User updated:`, users[userIndex]);
  });

program.parse();
