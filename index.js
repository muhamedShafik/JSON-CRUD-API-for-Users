const http = require("http");
const url = require("url");
const fs = require("fs");
const crypto = require("node:crypto");
const { json } = require("stream/consumers")
const dotenv = require("dotenv")
dotenv.config()

const server = http.createServer((req, res) => {
  const { method } = req;
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;
  // a route to add a neew user
  if (method === "POST" && pathname === "/create-users") {
    let data = [];

    try {
      const fileData = fs.readFileSync("data.json", "utf-8");
      if (fileData.trim()) {
        data = JSON.parse(fileData);
      }
    } catch {
      data = [];
    }

    const exists = data.some((user) => user.email === query.email);

    if (exists) {
      res.writeHead(409, { "Content-Type": "text/plain" });
      res.end("User already exists");
      return;
    }

    query.uid = crypto.randomUUID();
    data.push(query);

    fs.writeFile("data.json", JSON.stringify(data, null, 2), (err) => {
      if (err) {
        res.writeHead(500, { "Content-Type": "text/plain" });
        res.end("Error saving user");
        return;
      }
      res.writeHead(201, { "Content-Type": "text/plain" });
      res.end("User created successfully");
    });
  }

 
  if (method === "GET" && pathname === "/users") {
    let data = [];

    try {
      const fileData = fs.readFileSync("data.json", "utf-8");
      if (fileData.trim()) {
        data = JSON.parse(fileData);
      }
    } catch {
      data = [];
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    let finalData = JSON.stringify(data);
    res.end(finalData);
  }

  if (method === "PUT" && pathname === "/update-user") {
    const { id, name, age, email } = query;
    let data = [];
    const fileData = fs.readFileSync("data.json", "utf-8");
    if (fileData.trim()) {
      data = JSON.parse(fileData);
    }
    if (data.length == 0) {
      res.writeHead(404);
      res.end("No Users Found Add some users to update users");
      return;
    }
    
    if (!id) {
      res.writeHead(400);
      res.end("please enter the id to update a user");
      return;
    }
    let index = data.findIndex((user) => user.uid === id);
    if (index == -1) {
      res.writeHead(404);
      res.end(JSON.stringify(query));
      return;
    }
    if (name) data[index].name = name;
    if (age) data[index].age = Number(age);
    if (email) data[index].email = email;

    fs.writeFile("data.json", JSON.stringify(data, null, 2), (err) => {
      if (err) {
        res.writeHead(500, { "Content-Type": "text/plain" });
        res.end("Error updating user");
        return;
      }
      res.writeHead(201, { "Content-Type": "text/plain" });
      res.end("User updated successfully");
    });
    
  }

  if(method === "DELETE" && pathname === "/delete-user"){
    const {id} = query;
    let data = [];
    const fileData = fs.readFileSync("data.json", "utf-8");
    if (fileData.trim()) {
      data = JSON.parse(fileData);
    }
    if (data.length == 0) {
      res.writeHead(404);
      res.end("No Users Found Add some users to update users");
      return;
    }
    
    if (!id) {
      res.writeHead(400);
      res.end("please enter the id to update a user");
      return;
    }
    let newData = data.filter((user)=>user.uid != id)
    fs.writeFile("data.json", JSON.stringify(newData, null, 2), (err) => {
      if (err) {
        res.writeHead(500, { "Content-Type": "text/plain" });
        res.end("Error deleting user");
        return;
      }
      res.writeHead(201, { "Content-Type": "text/plain" });
      res.end("User deleted successfully");
    });



  }
});

server.listen( process.env.PORT , () => console.log(`Server running on:http://localhost:4000`));
