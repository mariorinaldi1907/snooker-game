var Bodies = Matter.Bodies;
var Body = Matter.Body;
var Events = Matter.Events;
var World = Matter.World;
var Engine = Matter.Engine;

var engine;
var cueMarioBall;
var walls;
var pocketsmoney;
var MarioBalls;
var colorMarioBalls;
var StickVisible = false;
var pullingBack = false;
var pullStartPos;
var score = 0;
var showStartScreen = true;
var gameMarioMode = 1;
var placingCueMarioBall = false;

var tableMarioWidth = 1000;
var tableMarioHeight = 500;
var wallhowthick = 8;
var MarioBallDiameter = tableMarioWidth / 36;
var MarioBallRadius = MarioBallDiameter / 2;
var showTutorial = false;
var tutorialScreen = 1;
var placingCueMarioBall = true;
var collisionMessage = '';
var collisionMessageTimer = 0; 
var collisionMessageDuration = 120;
var obstacles = [];
var obstacleSpeed = 2;
var obstacleDirection = 1;
var redBallsPottedInFrame = 0;
var advancedLevel = false;

function setup() {
    createCanvas(1400, 800);
    engine = Engine.create();
    engine.world.gravity.y = 0;
    MarioBalls = [];
    colorMarioBalls = [];
    createOrResetCueMarioBall(width / 4, height / 2); 
    walls = [];
    setupMarioWalls();
    setupMariopocketsmoney();
    if (gameMarioMode === 4) {
        setupMarioObstacles(); 
    }
    Events.on(engine, 'collisionStart', collisionHandler);
}

function setupMarioObstacles() {
    var obstacleWidth = 90;
    var obstacleHeight = 10;

    var obstaclePositions = [
        { x: width / 2.01, y : height / 2.01 - 100 },
        { x: width / 2.01 - 200, y: height / 2.01 + 100 },
        { x: width / 2.01 + 200, y: height / 2.01 + 100 }
    ];

    obstaclePositions.forEach(pos => {
        var obstacle = Bodies.rectangle(pos.x, pos.y, obstacleWidth, obstacleHeight, { isStatic: true });
        obstacles.push(obstacle);
    });

    World.add(engine.world, obstacles);
}

function draw() {
    background(200, 210, 32);
    Engine.update(engine);

    if (showStartScreen) {
        displayStartScreen();
    } else {
        drawMarioTable();
        drawMarioWalls();
        drawMariopocketsmoney();
        drawMarioMarioBalls();
        if (gameMarioMode === 4) {
            updateObstaclePositions();
            drawMarioObstacles();
        }
        if (!placingCueMarioBall) {
            drawMarioCueMarioBall();
        }
        drawMarioStick();
        checkMarioBallBoundaries();
        displayScoreAndCollision();
        displayTitle();
        if (placingCueMarioBall) {
            placeCueMarioBall();
        }
        if (showTutorial) {
            displayTutorialScreen(tutorialScreen);
        }
    }
}

function updateObstaclePositions() {
    obstacles.forEach(obstacle => {
        Body.translate(obstacle, { x: obstacleSpeed * obstacleDirection, y: 0 });

        // Reverse direction if obstacle hits the boundaries
        if (obstacle.position.x < (width - tableMarioWidth) / 2 + 50 || obstacle.position.x > width - (width - tableMarioWidth) / 2 - 50) {
            obstacleDirection *= -1;
        }
    });
}

function setupStarObstacles() {
    var starPositions = [
        { x: width / 2, y: height / 2 - 100 },
        { x: width / 2 - 300, y: height / 2 + 100},
        { x: width / 2 + 300, y: height / 2 + 100}
    ];

    starPositions.forEach(pos => {
        var star = createStar(pos.x, pos.y, 30, 70, 5);
        obstacles.push(star);
    });

    World.add(engine.world, obstacles);
}

function createStar(x, y, radius1, radius2, npoints) {
    radius1 *= 0.4;
    radius2 *= 0.4;

    var angle = TWO_PI / npoints;
    var halfAngle = angle / 2.0;
    var vertices = [];
    for (var ang = 0; ang < TWO_PI; ang += angle) {
        var starMarioy = y + sin(ang) * radius2;
        var starMariox = x + cos(ang) * radius2;
        vertices.push({ x: starMariox, y: starMarioy });
        starMarioy = y + sin(ang + halfAngle) * radius1;
        starMariox = x + cos(ang + halfAngle) * radius1;
        vertices.push({ x: starMariox, y: starMarioy });
    }
    var star = Bodies.fromVertices(x, y, vertices, { isStatic: true });
    return star;
}

function drawMarioObstacles() {
    fill(10);
    for (var i = 0; i < obstacles.length; i++) {
        drawMarioVertices(obstacles[i].vertices);
    }
}

function createOrResetCueMarioBall(x, y) {
    if (cueMarioBall) {
        World.remove(engine.world, cueMarioBall);
    }

    cueMarioBall = Bodies.circle(x, y, MarioBallRadius, {
        friction: 0.07,
        frictionAir: 0.02,
        restitution: 0.9

    });

    World.add(engine.world, cueMarioBall);
}

function displayTutorialScreen(screen) {
    if (screen === 1) {
        displayTutorial1();
    } else if (screen === 2) {
        displayTutorial2();
    } else if (screen === 3) {
        displayTutorial3();
    }
    // Add more as needed
}

function displayScoreAndCollision() {
    fill(253);
    textSize(32.1);
    textAlign(RIGHT);
    text("Score: " + score, width - 50, 40);

    if (collisionMessage !== '' && collisionMessageTimer > 0) {
        textSize(24);
        textAlign(RIGHT);
        text(collisionMessage, width - 51, 81);
        collisionMessageTimer--; 
    }
}

function displayTutorial1() {
    fill(0, 200);
    rect(500, 400, 2000, 800);
    fill(253);
    textSize(23);
    textAlign(CENTER, CENTER);
    text("Tutorial 1: How to shoot and aim", width / 2, height / 2);
    text("Welcome to our aiming tutorials!", width / 2, height / 2 + 30);
    text("Use the mouse to aim. Press and hold the left mouse button to adjust power on stick", width / 2, height / 2 + 60);
    text("Release Mouse to Shoot. Hit the red Balls into the various pockets to win!", width / 2, height / 2 + 90);

}

function displayTutorial2() {
    fill(0, 200);
    rect(500, 400, 2000, 800);
    fill(255);
    textSize(24);
    textAlign(CENTER, CENTER);
    text("Tutorial 2: Understanding different Game Modes", width / 2, height / 2);
    text("Welcome to the game modes tutorial!", width / 2, height / 2 + 30);
    text("Press keys 1, 2, or 3 to select different game modes:", width / 2, height / 2 + 60);
    text("1. Single Player: Hone your skillsets with the extrodinary Mario's Billiards", width / 2, height / 2 + 90);
    text("2. Unthinkable Mode 1: Defeat the Random Red Ball formation of Mario's Billiards", width / 2, height / 2 + 120);
    text("3. Unthinkable Mode 2: Get ready to crush the no formation version of Mario's Billiards", width / 2, height / 2 + 150);

}

function displayTutorial3() {
    fill(0, 200);
    rect(500, 400, 2000, 800);
    fill(255);
    textSize(24);
    textAlign(CENTER, CENTER);
    text("Tutorial 3: Advanced Strategies", width / 2, height / 2 - 100);
    text("1. Positioning: Always think about where the cue ball will end up after your shot.", width / 2, height / 2 - 50);
    text("2. Spin Control: Use spin to control the cue ball's movement and position.", width / 2, height / 2);
    text("3. Safety Shots: When you don't have a good shot, play a safety to make it", width / 2, height / 2 + 50);
    text("   difficult for your opponent.", width / 2, height / 2 + 75);
    text("4. Bank Shots: Use the cushions to your advantage for difficult angles.", width / 2, height / 2 + 125);
    text("5. Obstacle Navigation: In obstacle mode, plan your shots to avoid and use", width / 2, height / 2 + 175);
    text("   the obstacles to your advantage.", width / 2, height / 2 + 200);
}


function displayTitle() {
    fill(255);
    textSize(32);
    textAlign(CENTER);
    if (gameMarioMode === 1) {
        text("Red Triangle Formation Mode 1", width / 2, 50);
    } else if (gameMarioMode === 2) {1
        text("Random Red Ball Formation Mode 2", width / 2, 50);
    } else if (gameMarioMode === 3) {
        text("Random Formation for All Balls Mode 3", width / 2, 50);
    } else if (gameMarioMode === 4) {
        text("Obstacle Mode 4 \n Toggle 'i' for an advanced level twist to the game\n TRY AT YOUR OWN RISK", width / 2, 60);
    }
}

function displayStartScreen() {
    background(0);
    drawMarioClouds();
    textSize(48);
    textAlign(CENTER, CENTER);
    fill(255, 215, 0);
    text("Welcome to Mario Rinaldi's", width / 2, height / 4 - 30);
    textSize(60);
    fill(255, 69, 0);
    text("Snooker Time", width / 2, height / 4 + 30);
    drawMarioPoolStick(width / 4, height / 2);
    drawMarioPoolStick(3 * width / 4, height / 2, true);
    drawMarioMarioBallsInBackground();
    textSize(32);
    fill(255);
    text("Press '1' to Start Game with Triangle Formation", width / 2, height / 2 + 50);
    text("Press '2' to Start Game with Random Red Ball Formation", width / 2, height / 2 + 100);
    text("Press '3' to Start Game with All Balls in Random Positions", width / 2, height / 2 + 150);
    text("Press '4' to Start Game with obstacle snooker", width / 2, height / 2 + 200);
    text("Press 'R' to Reset Game", width / 2, height / 2 + 250);
    text("Once in the game and if you need tips press 't' and \n toggle between 'a','s' or 'd' to find more information", width / 2, height / 2 + 310);
    text("Use Mouse to Aim and Shoot", width / 2, height / 2 + 370);
}

function drawMarioPoolStick(x, y, mirror = false) {
    push();
    translate(x, y);
    if (mirror) scale(-1, 1);
    stroke(255);
    strokeWeight(8);
    line(-200, 0, 200, 0);
    strokeWeight(4);
    line(-200, -5, 200, -5);
    line(-200, 5, 200, 5);
    fill(139, 69, 19);
    noStroke();
    ellipse(200, 0, 20, 20);
    fill(255);
    ellipse(-200, 0, 20, 20);
    pop();
}

function drawMarioClouds() {
    fill(255);
    noStroke();
    ellipse(200, 100, 150, 80);
    ellipse(250, 120, 150, 80);
    ellipse(300, 100, 150, 80);

    ellipse(1100, 150, 150, 80);
    ellipse(1150, 170, 150, 80);
    ellipse(1200, 150, 150, 80);
}

function drawMarioMarioBallsInBackground() {
    fill(255, 0, 0);
    ellipse(300, 300, 50, 50); // Red MarioBall
    fill(255, 255, 0);
    ellipse(800, 400, 50, 50); // Yellow MarioBall
    fill(255, 255, 0);
    ellipse(600, 400, 50, 50); // Yellow MarioBall
    fill(255, 255, 0);
    ellipse(700, 400, 50, 50); // Yellow MarioBall
    fill(0, 255, 0);
    ellipse(1200, 300, 50, 50); // Green MarioBall
}

function setupMarioWalls() {
    walls = [];
    var wall1 = Bodies.rectangle(width / 2.01, (height - tableMarioHeight) / 2 + wallhowthick / 2 - 12, tableMarioWidth, wallhowthick, { isStatic: true });
    var wall2 = Bodies.rectangle(width / 2.01, height - (height - tableMarioHeight) / 2 - wallhowthick / 2 + 12, tableMarioWidth, wallhowthick, { isStatic: true });
    var wall3 = Bodies.rectangle((width - tableMarioWidth) / 2 + wallhowthick / 2 - 12, height / 2, wallhowthick, tableMarioHeight, { isStatic: true });
    var wall4 = Bodies.rectangle(width - (width - tableMarioWidth) / 2 - wallhowthick / 2 + 12, height / 2, wallhowthick, tableMarioHeight, { isStatic: true });

    walls.push(wall1, wall2, wall3, wall4);
    World.add(engine.world, walls);
}

function generateMarioBalls() {
    if (gameMarioMode === 1) {
        generateTriangleFormation();
    } else if (gameMarioMode === 2) {
        generateRandomRedMarioBalls();
    } else if (gameMarioMode === 3) {
        generateRandomAllMarioBalls();
    } else if (gameMarioMode === 4) {
        generateTriangleFormation();
    }
    if (gameMarioMode !== 3) {
        setupMarioColorMarioBalls();
    }
}


function generateTriangleFormation() {
    var positions = getSnookerMarioBallPositions();

    positions.redMarioBalls.forEach(pos => {
        var MarioBall = Bodies.circle(pos.x, pos.y, MarioBallRadius, { restitution: 0.8, friction: 0.01, frictionAir: 0.01 });
        MarioBall.render.fillStyle = 'red';
        MarioBalls.push(MarioBall);
    });

    World.add(engine.world, MarioBalls);
}

function generateRandomRedMarioBalls() {
    var redMarioBallPositions = getRandomMarioBallPositions();

    redMarioBallPositions.forEach(pos => {
        var MarioBall = Bodies.circle(pos.x, pos.y, MarioBallRadius, { restitution: 0.8, friction: 0.01, frictionAir: 0.01 });
        MarioBall.render.fillStyle = 'red';
        MarioBalls.push(MarioBall);
    });

    World.add(engine.world, MarioBalls);
}

function generateRandomAllMarioBalls() {
    var allMarioBallPositions = getRandomMarioBallPositions(21);

    var colors = Array(15).fill('red').concat(['yellow', 'green', 'brown', 'blue', 'pink', 'black']);
    var designatedPositions = getSnookerMarioBallPositions().colorMarioBalls;

    allMarioBallPositions.forEach((pos, i) => {
        var MarioBall = Bodies.circle(pos.x, pos.y, MarioBallRadius, { restitution: 0.8, friction: 0.01, frictionAir: 0.01 });
        MarioBall.render.fillStyle = colors[i];
        if (colors[i] !== 'red') {
            var designatedPosition = designatedPositions.find(MarioBallData => MarioBallData.color === colors[i]);
            MarioBall.designatedPosition = { x: designatedPosition.x, y: designatedPosition.y };
            colorMarioBalls.push(MarioBall);
        }
        MarioBalls.push(MarioBall);
    });

    World.add(engine.world, MarioBalls);
}

function setupMarioColorMarioBalls() {
    var positions = getSnookerMarioBallPositions().colorMarioBalls;

    positions.forEach(MarioBallData => {
        var MarioBall = Bodies.circle(MarioBallData.x, MarioBallData.y, MarioBallRadius, { restitution: 0.8, friction: 0.01, frictionAir: 0.01 });
        MarioBall.render.fillStyle = MarioBallData.color;
        MarioBall.designatedPosition = { x: MarioBallData.x, y: MarioBallData.y };
        MarioBalls.push(MarioBall);
        colorMarioBalls.push(MarioBall);
    });

    World.add(engine.world, colorMarioBalls);
}

function getSnookerMarioBallPositions() {
    var positions = {
        redMarioBalls: [],
        colorMarioBalls: []
    };
    var centerX = width / 2;
    var centerY = height / 2;
    var startX = centerX + 180;
    var startY = centerY; 

    for (var row = 0; row < 5; row++) {
        for (var col = 0; col <= row; col++) {
            positions.redMarioBalls.push({
                x: startX + row * MarioBallDiameter,
                y: startY - col * MarioBallDiameter + row * MarioBallRadius
            });
        }
    }
    positions.colorMarioBalls.push({ x: centerX - 350, y: centerY + 80, color: 'yellow' }); // Yellow MarioBall
    positions.colorMarioBalls.push({ x: centerX - 350, y: centerY - 80, color: 'green' }); // Green MarioBall
    positions.colorMarioBalls.push({ x: centerX - 350, y: centerY , color: 'brown' }); // Brown MarioBall
    positions.colorMarioBalls.push({ x: centerX, y: centerY, color: 'blue' }); // Blue MarioBall
    positions.colorMarioBalls.push({ x: centerX + 150, y: centerY, color: 'pink' }); // Pink MarioBall
    positions.colorMarioBalls.push({ x: startX + 4 * MarioBallDiameter + 50, y: centerY, color: 'black' }); // Black MarioBall

    return positions;
}

function getRandomMarioBallPositions(count = 15) {
    var positions = [];

    while (positions.length < count) {
        var posX = random((width - tableMarioWidth) / 2 + MarioBallRadius, width - (width - tableMarioWidth) / 2 - MarioBallRadius);
        var posY = random((height - tableMarioHeight) / 2 + MarioBallRadius, height - (height - tableMarioHeight) / 2 - MarioBallRadius);
        var validPosition = true;

        for (var i = 0; i < positions.length; i++) {
            if (dist(posX, posY, positions[i].x, positions[i].y) < MarioBallDiameter) {
                validPosition = false;
                break;
            }
        }
        if (validPosition) {
            positions.push({ x: posX, y: posY });
        }
    }
    return positions;
}

function drawMarioMarioBalls() {
    for (var i = 0; i < MarioBalls.length; i++) {
        fill(MarioBalls[i].render.fillStyle);
        drawMarioVertices(MarioBalls[i].vertices);
    }
}

function setupMariopocketsmoney() {
    pocketsmoney = [];
    var pocketDiameter = tableMarioWidth / 36 * 1.5;

    pocketsmoney.push({ x: (width - tableMarioWidth) / 2, y: (height - tableMarioHeight) / 2 });
    pocketsmoney.push({ x: width / 2, y: (height - tableMarioHeight) / 2 });
    pocketsmoney.push({ x: width - (width - tableMarioWidth) / 2, y: (height - tableMarioHeight) / 2 });
    pocketsmoney.push({ x: (width - tableMarioWidth) / 2, y: height - (height - tableMarioHeight) / 2 });
    pocketsmoney.push({ x: width / 2, y: height - (height - tableMarioHeight) / 2 });
    pocketsmoney.push({ x: width - (width - tableMarioWidth) / 2, y: height - (height - tableMarioHeight) / 2 });
}

function drawMarioWalls() {
    fill(125);
    for (var i = 0; i < walls.length; i++) {
        drawMarioVertices(walls[i].vertices);
    }
}

function drawMariopocketsmoney() {
    var pocketRadius = tableMarioWidth / 36 * 1.5 / 2;
    var coverRadius = pocketRadius + 5;
    fill(255, 255, 0);
    noStroke();
    for (var i = 0; i < pocketsmoney.length; i++) {
        var x = pocketsmoney[i].x;
        var y = pocketsmoney[i].y;
        
        if (i === 0 || i === 2 || i === 3 || i === 5) {
            // Top-left corner
            if (i === 0) {
                arc(x, y, coverRadius * 2, coverRadius * 2, 0, HALF_PI);
            }
            // Top-right corner
            if (i === 2) {
                arc(x, y, coverRadius * 2, coverRadius * 2, HALF_PI, PI);
            }
            // Bottom-left corner
            if (i === 3) {
                arc(x, y, coverRadius * 2, coverRadius * 2, PI + HALF_PI, TWO_PI);
            }
            // Bottom-right corner
            if (i === 5) {
                arc(x, y, coverRadius * 2, coverRadius * 2, PI, PI + HALF_PI);
            }
        } else { // Middle pocketsmoney
            // Top middle
            if (i === 1) {
                arc(x, y, coverRadius * 2, coverRadius * 2, 0, PI);
            }
            // Bottom middle
            if (i === 4) {
                arc(x, y, coverRadius * 2, coverRadius * 2, PI, TWO_PI);
            }
        }
    }
    fill(0);
    noStroke();
    for (var i = 0; i < pocketsmoney.length; i++) {
        ellipse(pocketsmoney[i].x, pocketsmoney[i].y, pocketRadius * 2);
    }
}

function drawMarioTable() {
    stroke(255);
    strokeWeight(2);
    noFill();1
    fill(166,112,78);
    rect(width / 2, height / 2, tableMarioWidth + 50, tableMarioHeight + 50);
    rectMode(CENTER);
    fill(20, 170, 32);
    rect(width / 2, height / 2, tableMarioWidth + 5,tableMarioHeight + 5);
    arc(width / 4, height / 2, tableMarioWidth / 6, tableMarioWidth / 6, PI / 2, -PI / 2);
    line(width / 4, (height - tableMarioHeight) / 2, width / 4, height - (height - tableMarioHeight) / 2);
    
}

function drawMarioCueMarioBall() {
    fill(255);
    drawMarioVertices(cueMarioBall.vertices);
}

function drawMarioStick() {
    if (StickVisible && !isMarioBallMoving(cueMarioBall) && !placingCueMarioBall) {
        stroke(30);
        strokeWeight(4);
        
        var StickLength = 150;
        var angle = atan2(mouseY - cueMarioBall.position.y, mouseX - cueMarioBall.position.x);
        
        if (pullingBack) {
            var pullBackLength = dist(mouseX, mouseY, pullStartPos.x, pullStartPos.y);
            line(
                cueMarioBall.position.x - cos(angle) * StickLength,
                cueMarioBall.position.y - sin(angle) * StickLength,
                cueMarioBall.position.x,
                cueMarioBall.position.y
            );
            line(
                cueMarioBall.position.x + cos(angle) * pullBackLength,
                cueMarioBall.position.y + sin(angle) * pullBackLength,
                cueMarioBall.position.x,
                cueMarioBall.position.y
            );
        } else {
            line(
                cueMarioBall.position.x - cos(angle) * StickLength,
                cueMarioBall.position.y - sin(angle) * StickLength,
                cueMarioBall.position.x,
                cueMarioBall.position.y
            );
        }
    }
}

function isMarioBallMoving(MarioBall) {
    return MarioBall.speed > 0.3;
}

function mouseMoved() {
    if (!placingCueMarioBall) {
        var distance = dist(mouseX, mouseY, cueMarioBall.position.x, cueMarioBall.position.y);
        StickVisible = distance < 25; 
    }
}

function mousePressed() {
    if (placingCueMarioBall) {
        placeCueMarioBallMousePressed();
    } else {
        var distance = dist(mouseX, mouseY, cueMarioBall.position.x, cueMarioBall.position.y);
        if (distance < 50) {
            pullingBack = true;
            pullStartPos = { x: mouseX, y: mouseY };
        }
    }
}

function mouseReleased() {
    if (placingCueMarioBall) {
        placeCueMarioBallMouseReleased();
    } else {
        if (pullingBack) {
            var maxForce = 0.04;
            var pullBackDistance = dist(mouseX, mouseY, pullStartPos.x, pullStartPos.y);
            var force = constrain(pullBackDistance / 1000, 0, maxForce);
            var angle = atan2(cueMarioBall.position.y - mouseY, cueMarioBall.position.x - mouseX);
            var forceX = force * cos(angle);
            var forceY = force * sin(angle);
            var appliedForce = { x: forceX, y: forceY };
            Body.applyForce(cueMarioBall, { x: cueMarioBall.position.x, y: cueMarioBall.position.y }, appliedForce);
            StickVisible = false;
            pullingBack = false;
        }
    }
}

function placeCueMarioBallMouseReleased() {
    if (placingCueMarioBall && isInSemiCircle(mouseX, mouseY)) {
        createOrResetCueMarioBall(mouseX, mouseY);
        placingCueMarioBall = false;
    }
}

function placeCueMarioBallMousePressed() {
    if (isInSemiCircle(mouseX, mouseY)) {
        createOrResetCueMarioBall(mouseX, mouseY);
        placingCueMarioBall = false;
    }
}

function isInSemiCircle(x, y) {
    var semiCircleX = width / 4;
    var semiCircleY = height / 2;
    var semiCircleRadius = tableMarioWidth / 6 / 2;
    return dist(x, y, semiCircleX, semiCircleY) < semiCircleRadius && x < semiCircleX;
}

function checkMarioBallBoundaries() {
    MarioBalls.forEach(MarioBall => {
        if (MarioBall.position.x < (width - tableMarioWidth) / 2 + wallhowthick / 2) {
            Body.setPosition(MarioBall, { x: (width - tableMarioWidth) / 2 + wallhowthick / 2, y: MarioBall.position.y });
            Body.setVelocity(MarioBall, { x: -MarioBall.velocity.x, y: MarioBall.velocity.y });
        } else if (MarioBall.position.x > width - (width - tableMarioWidth) / 2 - wallhowthick / 2) {
            Body.setPosition(MarioBall, { x: width - (width - tableMarioWidth) / 2 - wallhowthick / 2, y: MarioBall.position.y });
            Body.setVelocity(MarioBall, { x: -MarioBall.velocity.x, y: MarioBall.velocity.y });
        }
        if (MarioBall.position.y < (height - tableMarioHeight) / 2 + wallhowthick / 2) {
            Body.setPosition(MarioBall, { x: MarioBall.position.x, y: (height - tableMarioHeight) / 2 + wallhowthick / 2 });
            Body.setVelocity(MarioBall, { x: MarioBall.velocity.x, y: -MarioBall.velocity.y });
        } else if (MarioBall.position.y > height - (height - tableMarioHeight) / 2 - wallhowthick / 2) {
            Body.setPosition(MarioBall, { x: MarioBall.position.x, y: height - (height - tableMarioHeight) / 2 - wallhowthick / 2 });
            Body.setVelocity(MarioBall, { x: MarioBall.velocity.x, y: -MarioBall.velocity.y });
        }
    });
    // Ensure cue MarioBall remains within the table boundaries
    if (cueMarioBall.position.x < (width - tableMarioWidth) / 2 + wallhowthick / 2) {
        Body.setPosition(cueMarioBall, { x: (width - tableMarioWidth) / 2 + wallhowthick / 2, y: cueMarioBall.position.y });
        Body.setVelocity(cueMarioBall, { x: -cueMarioBall.velocity.x, y: cueMarioBall.velocity.y });
    } else if (cueMarioBall.position.x > width - (width - tableMarioWidth) / 2 - wallhowthick / 2) {
        Body.setPosition(cueMarioBall, { x: width - (width - tableMarioWidth) / 2 - wallhowthick / 2, y: cueMarioBall.position.y });
        Body.setVelocity(cueMarioBall, { x: -cueMarioBall.velocity.x, y: cueMarioBall.velocity.y });
    }
    if (cueMarioBall.position.y < (height - tableMarioHeight) / 2 + wallhowthick / 2) {
        Body.setPosition(cueMarioBall, { x: cueMarioBall.position.x, y: (height - tableMarioHeight) / 2 + wallhowthick / 2 });
        Body.setVelocity(cueMarioBall, { x: cueMarioBall.velocity.x, y: -cueMarioBall.velocity.y });
    } else if (cueMarioBall.position.y > height - (height - tableMarioHeight) / 2 - wallhowthick / 2) {
        Body.setPosition(cueMarioBall, { x: cueMarioBall.position.x, y: height - (height - tableMarioHeight) / 2 - wallhowthick / 2 });
        Body.setVelocity(cueMarioBall, { x: cueMarioBall.velocity.x, y: -cueMarioBall.velocity.y });
    }
}

function drawMarioVertices(vertices) {
    beginShape();
    for (var i = 0; i < vertices.length; i++) {
        vertex(vertices[i].x, vertices[i].y);
    }
    endShape(CLOSE);
}

function collisionHandler(event) {
    var pairs = event.pairs;
    collisionMessage = '';

    for (var i = 0; i < pairs.length; i++) {
        var pair = pairs[i];
        if (pair.bodyA === cueMarioBall || pair.bodyB === cueMarioBall) {
            var otherBody = pair.bodyA === cueMarioBall ? pair.bodyB : pair.bodyA;
            if (walls.includes(otherBody)) {
                collisionMessage = 'Cue MarioBall hit the Wall';
            } else if (otherBody.render && otherBody.render.fillStyle === 'red') {
                collisionMessage = 'Cue MarioBall hit a Red MarioBall';
            } else if (otherBody.render && otherBody.render.fillStyle && otherBody.render.fillStyle !== 'red') {
                collisionMessage = 'Cue MarioBall hit a Colored MarioBall';
            } else {
                collisionMessage = 'Cue MarioBall hit the Cushion';
            }
            collisionMessageTimer = collisionMessageDuration;
            //console.log(collisionMessage);
        }
        if (isMarioBall(pair.bodyA) && isPocket(pair.bodyA)) {
            if (pair.bodyA === cueMarioBall) {
                handleCueMarioBallPocketed();
            } else {
                handleColoredMarioBallPocketed(pair.bodyA);
            }
        } else if (isMarioBall(pair.bodyB) && isPocket(pair.bodyB)) {
            if (pair.bodyB === cueMarioBall) {
                handleCueMarioBallPocketed();
            } else {
                handleColoredMarioBallPocketed(pair.bodyB);
            }
        }
    }
    redBallsPottedInFrame = 0;
}

function handleCueMarioBallPocketed() {
    placingCueMarioBall = true;
    createOrResetCueMarioBall(mouseX, mouseY);
}

function handleColoredMarioBallPocketed(MarioBall) {
    if (MarioBall.render.fillStyle === 'red') {
        redBallsPottedInFrame++;
        if (redBallsPottedInFrame > 1) {
            collisionMessage = 'Error: Multiple red balls potted simultaneously!';
            collisionMessageTimer = collisionMessageDuration
        }
        removeMarioBall(MarioBall);
    } else {
        Body.setPosition(MarioBall, MarioBall.designatedPosition);
        Body.setVelocity(MarioBall, { x: 0, y: 0 });
    }
}

function isMarioBall(body) {
    return MarioBalls.includes(body) || body === cueMarioBall;
}

function isPocket(body) {
    for (var i = 0; i < pocketsmoney.length; i++) {
        var pocket = pocketsmoney[i];
        var pocketRadius = tableMarioWidth / 36 * 1.5 / 2;
        if (dist(body.position.x, body.position.y, pocket.x, pocket.y) < pocketRadius) {
            return true;
        }
    }
    return false;
}

function removeMarioBall(MarioBall) {
    World.remove(engine.world, MarioBall);

    var index = MarioBalls.indexOf(MarioBall);
    if (index !== -1) {
        MarioBalls.splice(index, 1);
        score += 10;
    }
}

function displayScore() {
    fill(255);
    textSize(32);
    textAlign(RIGHT);
    text("Score: " + score, width - 50, 40);
}

function keyPressed() {
    if (key === '1') {
        gameMarioMode = 1;
        showStartScreen = false;
        score = 0;
        resetMarioBallPositions();
    } else if (key === '2') {
        gameMarioMode = 2;
        showStartScreen = false;
        score = 0;
        resetMarioBallPositions();
    } else if (key === '3') {
        gameMarioMode = 3;
        showStartScreen = false;
        score = 0;
        resetMarioBallPositions();
    } else if (key === '4') {
        gameMarioMode = 4;
        advancedLevel = false;
        showStartScreen = false;
        score = 0;
        resetMarioBallPositions();
    } else if (key === 'r' || key === 'R') {
        showStartScreen = true;
        score = 0;
        resetMarioBallPositions();
    } else if (key === 'T' || key === 't') {
        showTutorial = !showTutorial;
    } else if (key === 'A' || key === 'a') {
        tutorialScreen = 1;
    } else if (key === 'S' || key === 's') {
        tutorialScreen = 2;
    } else if (key === 'D' || key === 'd') {
        tutorialScreen = 3;
    } else if (key === 'I' || key === 'i') {
        if (gameMarioMode === 4) {
            advancedLevel = !advancedLevel;
            score = 0;
            resetMarioBallPositions();
        }
    }
}

function resetMarioBallPositions() {
    World.clear(engine.world, false);
    MarioBalls = [];
    colorMarioBalls = [];
    obstacles = [];

    generateMarioBalls();
    placingCueMarioBall = true; 

    if (gameMarioMode === 4) {
        setupMarioObstacles();
        if (advancedLevel) {
            setupStarObstacles();
        }
    }
    if (gameMarioMode !== 4) {
        obstacles.forEach(obstacle => {
            World.remove(engine.world, obstacle);
        });
        obstacles = [];
    }

    setupMarioWalls();
    setupMariopocketsmoney();
}

function placeCueMarioBall() {
    fill(255);
    ellipse(mouseX, mouseY, MarioBallDiameter, MarioBallDiameter);
    stroke(255);
    noFill();
    var semiCircleX = width / 4.01;
    var semiCircleY = height / 2.01;
    var semiCircleRadius = tableMarioWidth / 6 / 2; 
    arc(semiCircleX, semiCircleY, tableMarioWidth / 6, tableMarioWidth / 6, PI / 2, -PI / 2);
    line(semiCircleX, (height - tableMarioHeight) / 2, semiCircleX, height - (height - tableMarioHeight) / 2);
}


/*Graphics Programming – N Mario Rinaldi – Snooker App - Report 


This Snooker App was designed with the intentions of making it interesting and inspiring for snooker players to play their favorite game on the go. This design of the snooker app also prioritizes user engagement and ease of use, leveraging the Matter.js physics engine for realistic interactions. The app also features distinct game modes from 1 to 4, a mouse-based cue function to allow players to really play their favorite game how they would like to play and a unique obstacle mode with advanced levels. 
Game Modes: 
1. Basic Mode ( Triangle Formation Mode )
2. Unique Mode 1 ( Random Red Ball Formation Mode )
3. Unique Mode 2 ( All Balls Random Mode )
- These 3 modes differ in the placements of the red balls and the coloured balls on the table making them unique and providing a. challenge to anyone that tries
4. Unique Mode 3 ( Obstacle Mode ) 
- This mode includes moving obstacles that might add complexity to the game. These obstacles move horizontally across the table, requiring players to time their shots very carefully 
Advanced Levels: Inside the obstacle mode, pressing the “I” key will activate the advanced level in which star-shaped objects will also appear. These elements are strategically placed to increase the difficulty, requiring players to navigate around them skilfully. This feature helps to distinguish my app from the typical snooker games that we see and this ensures that there is a layer of strategy and unpredictability is involved in this game.
Mouse-Based Cue/Cue-Ball Function : 
For this game, I actually opted to use a mouse-based cue function for its intuitive control and accessibility. Users can aim by moving the mouse and then be able to control the shot’s power by dragging the stick. They can also place the ball into the semi-circle using the mouse. This mimics the real-life experience of playing the snooker game. By carrying out this design I hoped to enhance the user immersion and reduce the learning curve itself, making the game accessible to both the experienced players and beginners themselves. 

Highlights to design : 
-	Tutorial Screens : I have integrated tutorial screens which help to guide new players through the game’s mechanics, ensuring they can quickly grasp how to play this game. Press ‘t’ for the tutorial in the game. 
-	Realistic Physics : Utilizing Matter.js ensures that there is realistic ball movement and collision dynamics which helps to enhance the overall gameplay experience
-	Visual Appeal : The design of the game uses vibrant colours and animations to make it visually engaging for users to play.
-	Dynamic Interface: This game dynamically updates the interface based on user inputs and game state allowing a seamless experience 
In a nutshell, my game provides a very user-friendly interface to enjoy playing snooker with cool elements involved in them. 
*/

