
const express = require("express");
const http = require("http");
const socketIo = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

app.use(express.json());
app.use(express.static("public"));

let coinPrice = 100;
let users = {}; // username -> { balance, coins }

io.on("connection", (socket) => {

    socket.on("login", (username) => {
        if (!users[username]) {
            users[username] = { balance: 10000, coins: 0 };
        }
        socket.username = username;
        socket.emit("userData", {
            balance: users[username].balance,
            coins: users[username].coins,
            price: coinPrice
        });
    });

    socket.on("buy", () => {
        const user = users[socket.username];
        if (!user) return;

        if (user.balance >= coinPrice) {
            user.balance -= coinPrice;
            user.coins += 1;
            coinPrice += 1;

            io.emit("priceUpdate", coinPrice);
            socket.emit("userData", {
                balance: user.balance,
                coins: user.coins,
                price: coinPrice
            });
        }
    });

    socket.on("sell", () => {
        const user = users[socket.username];
        if (!user) return;

        if (user.coins > 0) {
            user.balance += coinPrice;
            user.coins -= 1;
            coinPrice -= 1;

            io.emit("priceUpdate", coinPrice);
            socket.emit("userData", {
                balance: user.balance,
                coins: user.coins,
                price: coinPrice
            });
        }
    });
});

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
