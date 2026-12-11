let canvas = document.getElementById("gameCanvas");
let ctx = canvas.getContext("2d");


let menu = document.getElementById("menu");
let menuTitle = document.getElementById("menuTitle");

let playButton = document.getElementById("playButton");
let againButton = document.getElementById("againButton");
let homeButton = document.getElementById("homeButton");


let naggityyImage = new Image();
naggityyImage.src = "/bilder/naggityy.png"

let megisImage = new Image();
megisImage.src = "/bilder/megis.png"

let backgroundImage = new Image();
backgroundImage.src = "/bilder/background.png"

let gameState = "start";
let score = 0;
let spawnTimer = 0;

let bird = {
    x: 150,
    y: 200,
    width: 35,
    height: 35,
    speed: 0,
    gravity: 1000,
    jump: -350
};

let pipes = [];
let coins = [];


function createObstacle() {
    let topHeight = Math.random() * 150 + 50;

    pipes.push({
        x: 800,
        width: 65,
        topHeight: topHeight,
        bottomY: topHeight + 170,
        speed: 200
    });

    coins.push({
        x: 880,
        y: topHeight + 85,
        width: 25,
        height: 25,
        speed: 200,
        collected: false
    });
}


function input() {
    if (gameState === "playing") {
        bird.speed = bird.jump;
    }
}

function update(deltaTime) {
    if (gameState !== "playing") {
        return;
    }

    bird.speed += bird.gravity * deltaTime;
    bird.y += bird.speed * deltaTime;

    if (bird.y < 0 || bird.y + bird.height > canvas.height) {
        gameState = "gameover";
        showMenu();
        return;
    }

    spawnTimer += deltaTime;

    if (spawnTimer >= 2) {
        createObstacle();
        spawnTimer = 0;
    }
    for (let i = 0; i < pipes.length; i++) {
        pipes[i].x -= pipes[i].speed * deltaTime;
    }


    for (let i = 0; i < coins.length; i++) {
        coins[i].x -= coins[i].speed * deltaTime;
    }

    checkCollision();

    if (gameState !== "playing") {
        return;
    }

    for (let i = pipes.length - 1; i >= 0; i--) {
        if (pipes[i].x + pipes[i].width < 0) {
            pipes.splice(i, 1);
        }
    }


    for (let i = coins.length - 1; i >= 0; i--) {
        if (coins[i].x + coins[i].width < 0) {
            coins.splice(i, 1);
        }
    }

    if (score >= 15) {
        gameState = "win";
        showMenu();
    }
}
function checkAABB(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function checkCollision() {
    for (let i = 0; i < pipes.length; i++) {
        let topPipe = {
            x: pipes[i].x,
            y: 0,
            width: pipes[i].width,
            height: pipes[i].topHeight
        };

        let bottomPipe = {
            x: pipes[i].x,
            y: pipes[i].bottomY,
            width: pipes[i].width,
            height: 500 - pipes[i].bottomY
        };

        if (checkAABB(bird, topPipe) || checkAABB(bird, bottomPipe)) {
            gameState = "gameover"
            showMenu()
            return;
        }
    }

    for (let i = 0; i < coins.length; i++) {
        if (coins[i].collected === false && checkAABB(bird, coins[i])) {
            coins[i].collected = true
            score++
        }
    }
}
function drawBackground() {
    ctx.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height)
}

function drawBird() {
    ctx.drawImage(naggityyImage, bird.x, bird.y, bird.width, bird.height);
}
function drawPipes() {
    for (let i = 0; i < pipes.length; i++) {
        ctx.drawImage(megisImage, pipes[i].x, 0, 65, pipes[i].topHeight)
        ctx.drawImage(megisImage, pipes[i].x, pipes[i].bottomY, 65, 500 - pipes[i].bottomY)
    }
}


function drawCoins() {
    for (let i = 0; i < coins.length; i++) {
        if (coins[i].collected === false) {
            ctx.fillStyle = "yellow"
            ctx.beginPath();
            ctx.arc(
                coins[i].x + 12.5,
                coins[i].y + 12.5,
                12.5,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }
    }
}


function drawScore() {
    ctx.fillStyle = "black"
    ctx.font = "24px Arial"
    ctx.fillText("Coins: " + score + " / 15", 20, 35);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);


    drawBackground();

    if (gameState === "playing") {
        drawBird();
        drawPipes();
        drawCoins();
        drawScore();
    }
}


function showMenu() {
    menu.style.display = "block";

    playButton.style.display = "none";
    againButton.style.display = "none";
    homeButton.style.display = "none";

    if (gameState === "start") {
        menuTitle.textContent = "Naggity Bird";
        playButton.style.display = "inline-block";
    }

    if (gameState === "gameover") {
        menuTitle.textContent = "Game Over";
        againButton.style.display = "inline-block";
        homeButton.style.display = "inline-block";
    }

    if (gameState === "win") {
        menuTitle.textContent = "You Won!";
        againButton.style.display = "inline-block";
        homeButton.style.display = "inline-block";
    }
}

function resetGame() {
    bird.y = 200;
    bird.speed = 0;

    pipes = [];
    coins = [];

    score = 0;
    spawnTimer = 0;
}

function startGame() {
    resetGame();
    gameState = "playing";
    createObstacle();
    bird.speed = bird.jump;
    menu.style.display = "none";
}


playButton.addEventListener("click", startGame);
againButton.addEventListener("click", startGame);

homeButton.addEventListener("click", function () {
    resetGame();
    gameState = "start";
    showMenu();
});
document.addEventListener("keydown", function (event) {
    if (event.code === "Space") {
        event.preventDefault();

        if (!event.repeat) {
            input();
        }
    }
});

canvas.addEventListener("click", input);

let lastTime = 0;

function gameLoop(timestamp) {
    let deltaTime = (timestamp - lastTime) / 1000;
    lastTime = timestamp;

    deltaTime = Math.min(deltaTime, 1);

    update(deltaTime);
    draw();

    requestAnimationFrame(gameLoop);
}
showMenu();
requestAnimationFrame(gameLoop);