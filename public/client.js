let socket;
let myID;
let currentChatTarget = "";

function login() {
    myID = document.getElementById("clientID").value;

    if (!myID) return alert("Please enter your Client ID");

    socket = new WebSocket("ws://localhost:5001");

    socket.onopen = () => {
        socket.send(JSON.stringify({
            type: "REGISTER",
            clientID: myID
        }));

        document.getElementById("loginBox").style.display = "none";
        document.getElementById("chatContainer").style.display = "flex";
        document.getElementById("currentUserName").innerText = myID;
        
    };

    socket.onmessage = (event) => {
        let data = JSON.parse(event.data);

  
        if (data.type === "USER_LIST") {
            updateUsers(data.users);
        }

        if (data.type === "MESSAGE") {
            displayMessage(data);
        }
    };
}


function updateUsers(users) {
    let list = document.getElementById("usersList");
    list.innerHTML = "";

    users.forEach(user => {
        if (user !== myID) {
            let li = document.createElement("li");
            li.innerText = user;

            li.classList.add("user-item");

          
            li.onclick = () => {
                currentChatTarget = user;
                document.getElementById("chatMessages").innerHTML = "";

            
                document.querySelectorAll(".user-item").forEach(item => {
                    item.classList.remove("user-selected");
                });

                li.classList.add("user-selected");
            };

            list.appendChild(li);
        }
    });
}



function sendText() {
    let msg = document.getElementById("messageInput").value;

    if (!currentChatTarget) return alert("Select a user first");

    socket.send(JSON.stringify({
        type: "MESSAGE",
        from: myID,
        target: currentChatTarget,
        content: msg,
        contentType: "text"
    }));

    displayMessage({ from: "Me", content: msg, contentType: "text" });
    document.getElementById("messageInput").value = "";
}


function sendImage() {
    if (!currentChatTarget) return alert("Select a user first");

    let file = document.getElementById("imageInput").files[0];
    let reader = new FileReader();

    reader.onloadend = () => {
        socket.send(JSON.stringify({
            type: "MESSAGE",
            from: myID,
            target: currentChatTarget,
            content: reader.result,
            contentType: "image"
        }));

        displayMessage({ from: "Me", content: reader.result, contentType: "image" });
    };

    reader.readAsDataURL(file);
}

function displayMessage(data) {
    let chat = document.getElementById("chatMessages");
    let div = document.createElement("div");
    div.classList.add("message");

    if (data.from === "Me") div.classList.add("fromMe");

    if (data.contentType === "text") {
        div.innerHTML = `<b>${data.from}:</b> ${data.content}`;
    } else {
        div.innerHTML = `<b>${data.from}:</b><br><img src="${data.content}" width="200">`;
    }

    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
}
