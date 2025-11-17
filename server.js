const express = require("express");
const app = express();
const http = require("http").createServer(app);
const WebSocket = require("ws");

app.use(express.static("public"));
const wss = new WebSocket.Server({ server: http });

let clients = {};

wss.on("connection", ws => {
    console.log("New client connected");

    ws.on("message", raw => {
        let data;

        try {
            data = JSON.parse(raw);
        } catch (e) {
            console.log("Invalid JSON:", raw);
            return;
        }

      
        if (data.type === "REGISTER") {
            ws.clientID = data.clientID;
            clients[data.clientID] = ws;
            console.log(`Registered: ${data.clientID}`);
            sendUserList();
        }

     
        if (data.type === "MESSAGE") {
            let target = clients[data.target];

            if (target) {
                target.send(JSON.stringify({
                    type: "MESSAGE",
                    from: data.from,
                    content: data.content,
                    contentType: data.contentType
                }));

                console.log(`Message sent: ${data.from} → ${data.target}`);
            }
        }
    });

    ws.on("close", () => {
        if (ws.clientID && clients[ws.clientID]) {
            console.log(`Client disconnected: ${ws.clientID}`);
            delete clients[ws.clientID];
            sendUserList();
        }
    });
});


function sendUserList() {
    const users = Object.keys(clients);

    for (let id in clients) {
        clients[id].send(JSON.stringify({
            type: "USER_LIST",
            users: users
        }));
    }

    console.log("Updated user list:", users);
}

http.listen(5001, () => {
    console.log("Server running at http://localhost:5001");
});
