let roomHeight = 630;   
let floorY = 300;       
let trayHeight = 160;   
let pxPerCm = 1.8;

let wallColors = ['#F7F3E8', '#F8C6D3', '#F2E47F', '#27A868'];
let floorColors = ['#237FC9', '#E67C34', '#2C2C34'];   // floor never uses a wall color
let wallIndex = 0;
let floorIndex = 0;


let names = ['lamp', 'cabinet', 'chair', 'sofa', 'pendant', 'stool', 'peaked-pendant', 'curly-table', 'plaid-chair', 'collage-table'];
let images = [];

let realHeights = [
  0,    // lamp (table lamp)
  100,  // cabinet
  80,   // chair
  90,   // sofa
  0,    // pendant (hanging lamp)
  85,   // stool (table)
  0,    // peaked-pendant (hanging lamp)
  85,   // curly-table
  80,   // plaid-chair
  85    // collage-table
];

let lampScale = 0.33;
let tableLampScale = 0.24;

let requests = [
  'A dreamer who naps under wavy lamps',
  'A reader who needs one cozy corner',
  'Roommates who fight over the sofa',
  'A plant lover who wants it all green',
  'A night owl who loves soft lighting',
  'A party host with too many guests',
  'Someone who only eats candy for lunch',
  'A minimalist who secretly loves stripes',
  'A pink lover who refuses to grow up',
  'A tiny room, but a big personality'
];
let currentRequest = '';

// Popup
let popupOpen = false;  // is the popup open? (opens after the tutorial closes)

// How-to-play board at the start (hangs on a nail like a wall calendar)
let tutorialOpen = true;   // is the tutorial board open?
let tutY = -500;           // y position of the board, starts above the screen
let tutSwing = 0.12;       // how far it swings left/right, gets smaller over time
let tutBtn = { x: 0, y: 0, w: 160, h: 46 };
let tutFromH = false;      // opened with H? (if so, no renter request after closing)

// current scale of each furniture in the tray (grows slowly on hover)
let trayScale = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
let popupY = -320;      // y position of the popup, starts above the screen
let btnX = 0;           // button position and size (updated in drawPopup)
let btnY = 0;
let btnW = 160;
let btnH = 46;

// Poster mode and buttons
let posterMode = false;   // has the room turned into a poster?
let doneBtn = { x: 860, y: 22, w: 120, h: 44 };
let saveBtn = { x: 290, y: roomHeight + 106, w: 190, h: 44 };
let newBtn  = { x: 520, y: roomHeight + 106, w: 190, h: 44 };

// Night mode button (pop = little bounce when pressed)
let nightBtn   = { x: 758, y: 22, w: 90, h: 44, pop: 0 };
let flipBtn    = { x: 0, y: 0, w: 30, h: 30 };   // flip button next to the selected furniture, follows it

// Night mode
let nightMode = false;

// Random rating and comment on the poster
let stars = 0;
let comment = '';
let comments = [
  'Perfect for napping!',
  'The cat approves.',
  'Cozy, colorful, very you.',
  'Needs even more stripes!',
  'Ready for a party.',
  'Five-star vibes.',
  'Tiny room, big personality.',
  'Your renter wants to move in today.'
];

let items = [];


let selected = -1;      
let dragging = false;
let offsetX = 0;
let offsetY = 0;

function preload() {
  for (let i = 0; i < names.length; i++) {
    images[i] = loadImage(names[i] + '.png');
  }
}

function setup() {
  let cnv = createCanvas(1000, roomHeight + trayHeight);
  cnv.parent('room');   // put the canvas inside the element with id "room"

  addItem(3, 260, 300);   // sofa
  addItem(0, 580, 260);   // lamp
  addItem(4, 700, 0);     // pendant
  selected = -1;
  currentRequest = random(requests);
}

function draw() {
  drawRoom();

  for (let i = 0; i < items.length; i++) {
    drawItem(items[i]);
  }

  // Night mode: the room gets dark, lamps light up
  if (nightMode) {
    drawNight();
  }

  // Renter request card, top left (drawn above the night layer so it stays readable)
  drawCard();

  // Bounce animation: pop goes down by 1 every frame, back to normal size
  for (let i = 0; i < items.length; i++) {
    if (items[i].pop > 0) {
      items[i].pop = items[i].pop - 1;
    }
  }


  if (selected != -1 && posterMode == false) {
    let it = items[selected];
    noFill();
    stroke('#2C2C34');
    strokeWeight(2);
    rect(it.x - 5, it.y - 5, it.w + 10, it.h + 10);
    noStroke();

    // Flip button: small dark circle at the top-left corner of the selection box
    flipBtn.x = it.x - 20;
    flipBtn.y = it.y - 20;
    if (flipBtn.x < 0) flipBtn.x = 0;
    if (flipBtn.y < 0) flipBtn.y = 0;
    fill('#2C2C34');
    circle(flipBtn.x + 15, flipBtn.y + 15, 32);
    fill('#F7F3E8');
    textSize(16);
    textStyle(BOLD);
    textAlign(CENTER, CENTER);
    text('↔', flipBtn.x + 15, flipBtn.y + 15);
    textAlign(LEFT, BASELINE);
    textStyle(NORMAL);
  }

  if (posterMode) {
    drawPoster();
  } else {
    drawTray();
    drawButton(doneBtn, 'DONE ✓', '#27A868');
    if (nightMode) {
      drawButton(nightBtn, 'DAY', '#2C2C34');
    } else {
      drawButton(nightBtn, 'NIGHT', '#2C2C34');
    }
  }

  if (tutorialOpen) {
    drawTutorial();
  } else if (popupOpen) {
    drawPopup();
  }
}


function drawRoom() {
  noStroke();


  fill(wallColors[wallIndex]);
  rect(0, 0, width, floorY);

  // Line between wall and floor (turned off for now; remove the // below to bring it back)
  // if (floorColors[floorIndex] == '#2C2C34') {
  //   fill('#F7F3E8');
  // } else {
  //   fill('#2C2C34');
  // }
  // rect(0, floorY - 10, width, 10);

  fill(floorColors[floorIndex]);
  rect(0, floorY, width, roomHeight - floorY);


  for (let x = 250; x < 750; x = x + 40) {
    fill('#F7F3E8');
    rect(x, floorY + 70, 20, 200);
    fill('#F8C6DD');
    rect(x + 20, floorY + 70, 20, 200);
  }


}


// ---------- Renter request card and hint text (top left) ----------
function drawCard() {
  if (posterMode == false) {
    
    let cx = 20;
    let cy = 15;
    let cw = 420;
    let ch = 74;

    fill('#237FC9');                       // cobalt blue frame
    rect(cx, cy, cw, ch, 12);
    fill('#F7F3E8');                       // cream inner panel
    rect(cx + 6, cy + 6, cw - 12, ch - 12, 8);

    fill('#F8C6DD');                       // pink stripes on top
    for (let sx = cx + 16; sx < cx + cw - 16; sx = sx + 16) {
      rect(sx, cy + 6, 8, 10);
    }

    fill('#2C2C34');
    textStyle(BOLD);
    textSize(10);
    text('NEW REQUEST', cx + 18, cy + 34);
    fill('#237FC9');
    textSize(17);
    text(currentRequest, cx + 18, cy + 57);
    textStyle(NORMAL);
  
    // Hint text
    fill('#2C2C34');
    textSize(12);
    text('Press H to see how to play', 22, 118);
  }
}


function drawTray() {
  noStroke();
  fill('#F7F3E8');
  rect(0, roomHeight, width, trayHeight);
  fill('#2C2C34');
  rect(0, roomHeight, width, 3);

  let slotW = width /names.length;   // width of each slot

  for (let i = 0; i < names.length; i++) {
    let slotX = i * slotW;

    // only counts as hover when the mouse is on the furniture image (not the whole slot)
    let hover = overTrayItem(i);
    if (hover) {
      fill('#F8C6DD');
      rect(slotX, roomHeight + 3, slotW, trayHeight - 3);
    }

    // on hover, grow to 1.05x (stays inside the tray), then slowly back to 1x
    let target = 1;
    if (hover && popupOpen == false && tutorialOpen == false) {
      target = 1.05;
    }
    trayScale[i] = trayScale[i] + (target - trayScale[i]) * 0.2;

    let img = images[i];
    let s = min(80 / img.width, 110 / img.height) * trayScale[i];
    let w = img.width * s;
    let h = img.height * s;

    // on hover, wiggle left/right around the bottom center using sin
    let angle = 0;
    if (target > 1) {
      angle = sin(frameCount * 0.25) * 0.06;
    }
    push();
    translate(slotX + slotW / 2, roomHeight + 125);   // move the origin to the bottom center of the furniture
    rotate(angle);
    image(img, -w / 2, -h, w, h);
    pop();


    fill('#2C2C34');
    textSize(10);
    textAlign(CENTER);
    text(names[i], slotX + slotW / 2, roomHeight + 148);
    textAlign(LEFT);
  }
}

// Work out how tall a piece of furniture is on screen
function getHeight(type) {
  if (names[type] == 'lamp') {
    return images[type].height * tableLampScale;   // table lamp: a bit smaller
  }
  if (names[type] == 'pendant' || names[type] == 'peaked-pendant') {
    return images[type].height * lampScale;   // hanging lamps: image size
  }
  return realHeights[type] * pxPerCm;         // other furniture: real-life height
}

function addItem(type, x, y) {
  let h = getHeight(type);                              // height on screen
  let w = images[type].width * h / images[type].height; // width follows the image ratio
  let item = {
    type: type,
    x: x,
    y: y,
    w: w,
    h: h,
    hanging: (names[type] == 'pendant' || names[type] == 'peaked-pendant'),
    pop: 10,          // bounce once when added
    flipped: false    // flipped left/right?
  };
  items.push(item);
  selected = items.length - 1;
}


function mousePressed() {
  // Tutorial open: only GOT IT works, then the renter request pops up
  if (tutorialOpen) {
    if (overButton(tutBtn)) {
      tutorialOpen = false;
      // Only show the request on the first visit; if opened with H, go straight back to the room
      if (tutFromH == false) {
        popupOpen = true;
        popupY = -320;
      }
      tutFromH = false;
    }
    return;
  }

  // Popup open: only the button works
  if (popupOpen) {
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
      popupOpen = false;
    }
    return;
  }

  // Poster mode: only SAVE or NEW ROOM work
  if (posterMode) {
    if (overButton(saveBtn)) {
      get(0, 0, width, roomHeight + 96).save('my-uzoom-room', 'png');   // save only the poster area
    }
    if (overButton(newBtn)) {
      startNewRoom();
    }
    return;
  }

  // Click DONE: turn into a poster
  if (overButton(doneBtn)) {
    posterMode = true;
    selected = -1;
    dragging = false;
    // Random rating: 3 to 5 stars, plus a random comment
    stars = floor(random(3, 6));
    comment = random(comments);
    return;
  }

  // Night mode button
  if (overButton(nightBtn)) {
    nightMode = !nightMode;   // true becomes false, false becomes true
    nightBtn.pop = 6;
    return;
  }

  // Click the ↔ next to the selected furniture: flip left/right
  if (selected != -1 && overButton(flipBtn)) {
    items[selected].flipped = !items[selected].flipped;
    items[selected].pop = 8;
    return;
  }

  if (mouseY > roomHeight && mouseY < height) {
    let slotW = width / names.length;
    let i = floor(mouseX / slotW);
    if (i >= 0 && i < names.length && overTrayItem(i)) {   // must click on the furniture image to add it to the room
      let h = getHeight(i);
      let w = images[i].width * h / images[i].height;
      let x = random(150, width - 150 - w);
      let y = random(floorY + 20, roomHeight - 20) - h;   
      if (names[i] == 'pendant' || names[i] == 'peaked-pendant') {
        y = 0;   // hanging lamps hang from the ceiling
      }
      addItem(i, x, y);
    }
    return;
  }


  if (mouseY > 0 && mouseY < roomHeight) {
    selected = -1;
    for (let i = items.length - 1; i >= 0; i--) {
      let it = items[i];
      if (mouseX > it.x && mouseX < it.x + it.w && mouseY > it.y && mouseY < it.y + it.h) {
       
        items.splice(i, 1);
        items.push(it);
        selected = items.length - 1;
        dragging = true;
        offsetX = mouseX - it.x;
        offsetY = mouseY - it.y;
        it.pop = 8;   // bounce when clicked
        break;
      }
    }
  }
}

function mouseDragged() {
  if (dragging && selected != -1) {
    let it = items[selected];
    it.x = mouseX - offsetX;
    if (it.hanging == false) {
      it.y = mouseY - offsetY;   // hanging lamps only move left/right
    }


    if (it.x < 0) it.x = 0;
    if (it.x > width - it.w) it.x = width - it.w;
    if (it.y < 0) it.y = 0;
    if (it.y > roomHeight - it.h) it.y = roomHeight - it.h;
  }
}

function mouseReleased() {
  dragging = false;
}
function keyPressed() {
  if (posterMode || tutorialOpen) return;   // keyboard does nothing in poster mode or while the tutorial is open

  // H opens the tutorial board again
  if (key == 'h' || key == 'H') {
    tutorialOpen = true;
    tutY = -500;
    tutSwing = 0.12;
    tutFromH = true;
    return;
  }

  // Delete the selected furniture
  if ((keyCode == BACKSPACE || keyCode == DELETE) && selected != -1) {
    items.splice(selected, 1);
    selected = -1;
  }
  // W changes the wall color
  if (key == 'w' || key == 'W') {
    changeWall();
  }
  // F changes the floor color
  if (key == 'f' || key == 'F') {
    changeFloor();
  }
  // N gives a new renter request (popup shows again)
  if (key == 'n' || key == 'N') {
    currentRequest = random(requests);
    popupY = -320;
    popupOpen = true;
  }
}

// ---------- Popup ----------
function drawPopup() {
  // Darken the background
  noStroke();
  fill(44, 44, 52, 120);
  rect(0, 0, width, height);

  // Popup slides down: each frame moves 15% of the remaining distance, slowing near the end
  popupY = popupY + (140 - popupY) * 0.15;

  let x = 270;
  let y = popupY;
  let w = 460;
  let h = 270;

  // Cobalt blue frame
  fill('#237FC9');
  rect(x, y, w, h, 20);

  // Cream inner panel
  fill('#F7F3E8');
  rect(x + 12, y + 12, w - 24, h - 24, 12);

  // Pink stripes on top
  fill('#F8C6DD');
  for (let sx = x + 30; sx < x + w - 30; sx = sx + 24) {
    rect(sx, y + 12, 12, 28);
  }

  // Title
  fill('#2C2C34');
  textStyle(BOLD);
  textSize(12);
  text('NEW REQUEST FROM A RENTER', x + 34, y + 70);

  // Renter request (long text wraps automatically)
  fill('#237FC9');
  textSize(24);
  text(currentRequest, x + 34, y + 84, w - 68, 70);
  textStyle(NORMAL);

  // Button: turns red on hover
  btnX = x + w / 2 - btnW / 2;
  btnY = y + h - 76;
  if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
    fill('#E62E2E');
  } else {
    fill('#27A868');
  }
  rect(btnX, btnY, btnW, btnH, 23);

  fill('#F7F3E8');
  textStyle(BOLD);
  textSize(16);
  textAlign(CENTER, CENTER);
  text("LET'S GO", btnX + btnW / 2, btnY + btnH / 2);

  // Red round NEW sticker
  fill('#E62E2E');
  circle(x + w - 10, y + 8, 64);
  fill('#F7F3E8');
  textSize(14);
  text('NEW!', x + w - 10, y + 8);

  textAlign(LEFT, BASELINE);
  textStyle(NORMAL);
}
// ---------- Buttons ----------
// Is the mouse over the button?
function overButton(b) {
  return mouseX > b.x && mouseX < b.x + b.w && mouseY > b.y && mouseY < b.y + b.h;
}

// Draw a brand-style button: rounded, no border, changes color on hover
function drawButton(b, label, col) {
  // Bounce: the bigger pop is, the bigger the button
  let g = 0;
  if (b.pop > 0) {
    g = b.pop;
    b.pop = b.pop - 1;
  }
  let x = b.x - g;
  let y = b.y - g;
  let w = b.w + g * 2;
  let h = b.h + g * 2;

  noStroke();
  if (overButton(b)) {
    if (col == '#E62E2E') {
      fill('#2C2C34');   // red button: turns dark on hover
    } else {
      fill('#E62E2E');   // other buttons: turn red on hover
    }
  } else {
    fill(col);
  }
  // Only the DONE button gets a dark border; other buttons have none
  if (b == doneBtn) {
    stroke('#2C2C34');
    strokeWeight(3);
  }
  rect(x, y, w, h, 22);
  noStroke();

  fill('#F7F3E8');
  textStyle(BOLD);
  textSize(15);
  textAlign(CENTER, CENTER);
  text(label, b.x + b.w / 2, b.y + b.h / 2);
  textAlign(LEFT, BASELINE);
  textStyle(NORMAL);
}

// ---------- Poster ----------
function drawPoster() {
  noStroke();

  // No border, the room fills the whole poster
  // UZOOM logo: cream tag at the top left
  fill('#F7F3E8');
  rect(0, 0, 226, 74, 0, 0, 16, 0);
  fill('#237FC9');
  textStyle(BOLD);
  textSize(46);
  text('UZOOM', 18, 56);

  // Red MY ROOM sticker
  fill('#E62E2E');
  circle(width - 90, 95, 104);
  fill('#F7F3E8');
  textSize(17);
  textAlign(CENTER, CENTER);
  text('MY\nROOM', width - 90, 95);
  textAlign(LEFT, BASELINE);

  // Cobalt blue band under the room
  fill('#237FC9');
  rect(0, roomHeight, width, 96);
  fill('#F7F3E8');
  textSize(22);
  text('ZOOM INTO YOUR UNIQUE SPACE', 36, roomHeight + 40);
  textStyle(NORMAL);
  textSize(14);
  text('Designed for: ' + currentRequest, 36, roomHeight + 66);

  // Right side: random rating (filled stars = score)
  let starText = '';
  for (let i = 0; i < 5; i++) {
    if (i < stars) {
      starText = starText + '★';
    } else {
      starText = starText + '☆';
    }
  }
  textAlign(RIGHT, BASELINE);
  textStyle(BOLD);
  textSize(22);
  text('RENTER RATING ' + starText, width - 36, roomHeight + 40);
  textStyle(NORMAL);
  textSize(14);
  text(comment, width - 36, roomHeight + 66);
  textAlign(LEFT, BASELINE);

  // Pink stripes at the bottom of the band
  fill('#F8C6DD');
  for (let x = 0; x < width; x = x + 40) {
    rect(x, roomHeight + 88, 20, 8);
  }

  // Button area below (not saved in the poster)
  fill('#F7F3E8');
  rect(0, roomHeight + 96, width, height - roomHeight - 96);
  drawButton(saveBtn, 'SAVE POSTER', '#27A868');
  drawButton(newBtn, 'NEW ROOM', '#237FC9');
}

// ---------- Start over ----------
function startNewRoom() {
  posterMode = false;
  nightMode = false;
  items = [];
  addItem(3, 260, 300);   // sofa
  addItem(0, 580, 260);   // lamp
  addItem(4, 700, 0);     // pendant
  selected = -1;
  currentRequest = random(requests);
  popupY = -320;
  popupOpen = true;
}

// ---------- Change wall / floor color: random, always different from the current one ----------
function changeWall() {
  let nextWall = wallIndex;
  while (nextWall == wallIndex) {
    nextWall = floor(random(wallColors.length));
  }
  wallIndex = nextWall;
}

function changeFloor() {
  let nextFloor = floorIndex;
  while (nextFloor == floorIndex) {
    nextFloor = floor(random(floorColors.length));
  }
  floorIndex = nextFloor;
}

// ---------- Draw one piece of furniture: can bounce and flip ----------
function drawItem(it) {
  let g = it.pop;   // the bigger pop is, the bigger the furniture
  if (it.flipped) {
    // Flip: move the origin to the right edge, then reverse the x direction
    push();
    translate(it.x + it.w, it.y);
    scale(-1, 1);
    image(images[it.type], -g, -g, it.w + g * 2, it.h + g * 2);
    pop();
  } else {
    image(images[it.type], it.x - g, it.y - g, it.w + g * 2, it.h + g * 2);
  }
}

// ---------- Night mode ----------
function drawNight() {
  // A see-through dark blue layer over the whole room
  noStroke();
  fill(27, 31, 70, 170);
  rect(0, 0, width, roomHeight);

  // For each lamp: draw rings of warm yellow light, then the lamp on top so it looks lit
  for (let i = 0; i < items.length; i++) {
    let it = items[i];
    let name = names[it.type];
    if (name == 'lamp' || name == 'pendant' || name == 'peaked-pendant') {
      let lx = it.x + it.w / 2;
      let ly = it.y + it.h * 0.8;      // hanging lamp: light comes from the bulb at the bottom
      if (name == 'lamp') {
        ly = it.y + it.h * 0.25;       // table lamp: light at the lampshade
      }
      // Many very faint circles stacked: brighter in the middle, fading outward, like glowing light
      fill(255, 210, 140, 4);
      for (let r = 320; r > 0; r = r - 4) {
        circle(lx, ly, r);
      }
      drawItem(it);
    }
  }
}

// ---------- How-to-play board: hangs on a nail like a wall calendar ----------
function drawTutorial() {
  // Darken the background
  noStroke();
  fill(44, 44, 52, 120);
  rect(0, 0, width, height);

  // Falls down: like the popup, each frame moves 15% of the remaining distance
  tutY = tutY + (160 - tutY) * 0.15;
  // Swings left/right with sin; the swing gets smaller every frame until it stops
  tutSwing = tutSwing * 0.96;
  let angle = sin(frameCount * 0.12) * tutSwing;

  let w = 420;
  let h = 430;
  let nailX = width / 2;
  let nailY = tutY - 70;   // nail is 70 px above the board

  push();
  translate(nailX, nailY);   // move the origin to the nail so the board swings around it
  rotate(angle);

  // Two hanging strings
  stroke('#2C2C34');
  strokeWeight(3);
  line(0, 0, -w / 2 + 60, 70);
  line(0, 0, w / 2 - 60, 70);
  noStroke();

  // Board (all positions below are relative to the nail)
  let x = -w / 2;
  let y = 70;
  fill('#237FC9');                 // cobalt blue frame
  rect(x, y, w, h, 16);
  fill('#F7F3E8');                 // cream paper
  rect(x + 12, y + 40, w - 24, h - 52, 8);

  // Calendar top: red bar + a row of binding rings
  fill('#E62E2E');
  rect(x, y, w, 40, 16, 16, 0, 0);
  fill('#F7F3E8');
  for (let i = 0; i < 8; i++) {
    circle(x + 45 + i * 47, y + 20, 12);
  }

  // Title
  fill('#237FC9');
  textStyle(BOLD);
  textSize(30);
  textAlign(CENTER, BASELINE);
  text('HOW TO PLAY', 0, y + 90);

  // How to play: small pink labels on the left, instructions on the right
  let rows = [
    ['DRAG', 'move furniture'],
    ['↔', 'flip furniture'],
    ['DELETE', 'remove furniture'],
    ['W', 'change the wall'],
    ['F', 'change the floor'],
    ['NIGHT', 'turn off the lights'],
    ['DONE', 'make your poster']
  ];
  for (let i = 0; i < rows.length; i++) {
    let ry = y + 118 + i * 32;
    fill('#F8C6DD');
    rect(x + 50, ry, 90, 24, 12);
    fill('#2C2C34');
    textStyle(BOLD);
    textSize(13);
    textAlign(CENTER, CENTER);
    text(rows[i][0], x + 95, ry + 12);
    textStyle(NORMAL);
    textSize(15);
    textAlign(LEFT, CENTER);
    text(rows[i][1], x + 160, ry + 12);
  }

  // GOT IT button (swings with the board)
  let bx = -80;
  let by = y + h - 66;
  tutBtn.x = nailX + bx;   // remember the button's position on screen to check for clicks
  tutBtn.y = nailY + by;
  if (overButton(tutBtn)) {
    fill('#E62E2E');
  } else {
    fill('#27A868');
  }
  rect(bx, by, 160, 46, 23);   // no border
  fill('#F7F3E8');
  textStyle(BOLD);
  textSize(16);
  textAlign(CENTER, CENTER);
  text('GOT IT!', 0, by + 23);

  // Nail
  fill('#2C2C34');
  circle(0, 0, 14);

  pop();
  textAlign(LEFT, BASELINE);
  textStyle(NORMAL);
}

// ---------- Is the mouse on the image of furniture i in the tray? ----------
function overTrayItem(i) {
  let slotW = width / names.length;
  let img = images[i];
  let s = min(80 / img.width, 110 / img.height);
  let w = img.width * s;
  let h = img.height * s;
  let x = i * slotW + (slotW - w) / 2;
  let y = roomHeight + 125 - h;
  return mouseX > x && mouseX < x + w && mouseY > y && mouseY < roomHeight + 125;
}


// Clicking the nav or buttons smoothly scrolls to that part of the page
// (the p5 editor shows the page in a small iframe where normal #links don't jump, so we use this function)
function goTo(id) {
  document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}
