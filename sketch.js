let roomHeight = 630;   
let floorY = 300;       
let trayHeight = 160;   
let pxPerCm = 1.8;

let wallColors = ['#F7F3E8', '#F8C6D3', '#F2E47F', '#27A868'];
let floorColors = ['#237FC9', '#E67C34', '#2C2C34'];   // 地板不用墙的颜色
let wallIndex = 0;
let floorIndex = 0;


let names = ['lamp', 'cabinet', 'chair', 'sofa', 'pendant', 'stool', 'peaked-pendant', 'curly-table', 'plaid-chair', 'collage-table'];
let images = [];

let realHeights = [
  0,    // lamp 台灯
  100,  // cabinet 矮柜
  80,   // chair 椅子
  90,   // sofa 沙发
  0,    // pendant 吊灯
  85,   // stool 桌子
  0,    // peaked-pendant 吊灯
  85,   // curly-table 桌子
  80,   // plaid-chair 椅子
  85    // collage-table 桌子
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

// 弹窗
let popupOpen = false;  // 弹窗是否打开（说明板关掉之后才打开）

// 一开始的使用说明板（像挂历一样挂在钉子上）
let tutorialOpen = true;   // 说明板是否打开
let tutY = -500;           // 说明板的 y 位置，一开始在画面上方外面
let tutSwing = 0.12;       // 左右摆动的幅度，会越来越小
let tutBtn = { x: 0, y: 0, w: 160, h: 46 };
let tutFromH = false;      // 是不是按 H 打开的（按 H 打开的，关掉后不再弹租客要求）

// 家具栏里每件家具现在的放大倍数（鼠标经过时慢慢变大）
let trayScale = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
let popupY = -320;      // 弹窗的 y 位置，一开始在画面上方外面
let btnX = 0;           // 按钮的位置和大小（在 drawPopup 里更新）
let btnY = 0;
let btnW = 160;
let btnH = 46;

// 海报模式和按钮
let posterMode = false;   // 是否已经变成海报
let doneBtn = { x: 860, y: 22, w: 120, h: 44 };
let saveBtn = { x: 290, y: roomHeight + 106, w: 190, h: 44 };
let newBtn  = { x: 520, y: roomHeight + 106, w: 190, h: 44 };

// 夜间模式按钮（pop 用来做按下去弹一下的动画）
let nightBtn   = { x: 758, y: 22, w: 90, h: 44, pop: 0 };
let flipBtn    = { x: 0, y: 0, w: 30, h: 30 };   // 选中家具旁边的翻转按钮，位置跟着家具变

// 夜间模式
let nightMode = false;

// 海报的随机打分和评语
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
  cnv.parent('room');   // 把画布放进网页里 id 是 room 的位置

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

  // 夜间模式：房间变暗，灯亮起来
  if (nightMode) {
    drawNight();
  }

  // 左上角的租客要求卡片（画在夜色上面，晚上也看得清）
  drawCard();

  // 弹跳动画：每一帧 pop 减 1，慢慢变回原样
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

    // 翻转按钮：选中框左上角的小黑圆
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

  // 墙和地板的分界线（先关掉试试看；想要回来就把下面几行的 // 删掉）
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


// ---------- 左上角的租客要求卡片和提示文字 ----------
function drawCard() {
  if (posterMode == false) {
    
    let cx = 20;
    let cy = 15;
    let cw = 420;
    let ch = 74;

    fill('#237FC9');                       // 钴蓝色外框
    rect(cx, cy, cw, ch, 12);
    fill('#F7F3E8');                       // 奶油色内框
    rect(cx + 6, cy + 6, cw - 12, ch - 12, 8);

    fill('#F8C6DD');                       // 顶部粉色条纹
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
  
    // 提示文字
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

  let slotW = width /names.length;   // 每格的宽度

  for (let i = 0; i < names.length; i++) {
    let slotX = i * slotW;

    // 只有鼠标在家具图片上时才算 hover（不是整个格子）
    let hover = overTrayItem(i);
    if (hover) {
      fill('#F8C6DD');
      rect(slotX, roomHeight + 3, slotW, trayHeight - 3);
    }

    // 鼠标经过时稍微放大到 1.05 倍（不会超出家具栏），离开后慢慢变回 1 倍
    let target = 1;
    if (hover && popupOpen == false && tutorialOpen == false) {
      target = 1.05;
    }
    trayScale[i] = trayScale[i] + (target - trayScale[i]) * 0.2;

    let img = images[i];
    let s = min(80 / img.width, 110 / img.height) * trayScale[i];
    let w = img.width * s;
    let h = img.height * s;

    // 鼠标经过时左右轻轻晃动：以家具底部中间为中心，用 sin 来回转一点点
    let angle = 0;
    if (target > 1) {
      angle = sin(frameCount * 0.25) * 0.06;
    }
    push();
    translate(slotX + slotW / 2, roomHeight + 125);   // 原点移到家具底部中间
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

// 算出一件家具在画面上的高度
function getHeight(type) {
  if (names[type] == 'lamp') {
    return images[type].height * tableLampScale;   // 台灯：小一点
  }
  if (names[type] == 'pendant' || names[type] == 'peaked-pendant') {
    return images[type].height * lampScale;   // 吊灯：原尺寸
  }
  return realHeights[type] * pxPerCm;         // 其他家具：按真实高度
}

function addItem(type, x, y) {
  let h = getHeight(type);                              // 画面上的高度
  let w = images[type].width * h / images[type].height; // 宽度按图片比例跟着变
  let item = {
    type: type,
    x: x,
    y: y,
    w: w,
    h: h,
    hanging: (names[type] == 'pendant' || names[type] == 'peaked-pendant'),
    pop: 10,          // 刚加进来时弹一下
    flipped: false    // 有没有左右翻转
  };
  items.push(item);
  selected = items.length - 1;
}


function mousePressed() {
  // 说明板打开时：只能点 GOT IT，点完接着弹出租客要求
  if (tutorialOpen) {
    if (overButton(tutBtn)) {
      tutorialOpen = false;
      // 第一次进来才接着弹出租客要求；按 H 打开的就直接回到房间
      if (tutFromH == false) {
        popupOpen = true;
        popupY = -320;
      }
      tutFromH = false;
    }
    return;
  }

  // 弹窗打开时，只能点按钮
  if (popupOpen) {
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
      popupOpen = false;
    }
    return;
  }

  // 海报模式：只能点 SAVE 或 NEW ROOM
  if (posterMode) {
    if (overButton(saveBtn)) {
      get(0, 0, width, roomHeight + 96).save('my-uzoom-room', 'png');   // 只存海报那一块
    }
    if (overButton(newBtn)) {
      startNewRoom();
    }
    return;
  }

  // 点 DONE：变成海报
  if (overButton(doneBtn)) {
    posterMode = true;
    selected = -1;
    dragging = false;
    // 随机打分：3 到 5 颗星，再随机一句评语
    stars = floor(random(3, 6));
    comment = random(comments);
    return;
  }

  // 夜间模式按钮
  if (overButton(nightBtn)) {
    nightMode = !nightMode;   // true 变 false，false 变 true
    nightBtn.pop = 6;
    return;
  }

  // 点选中家具旁边的 ↔：左右翻转
  if (selected != -1 && overButton(flipBtn)) {
    items[selected].flipped = !items[selected].flipped;
    items[selected].pop = 8;
    return;
  }

  if (mouseY > roomHeight && mouseY < height) {
    let slotW = width / names.length;
    let i = floor(mouseX / slotW);
    if (i >= 0 && i < names.length && overTrayItem(i)) {   // 要点在家具图片上才加进房间
      let h = getHeight(i);
      let w = images[i].width * h / images[i].height;
      let x = random(150, width - 150 - w);
      let y = random(floorY + 20, roomHeight - 20) - h;   
      if (names[i] == 'pendant' || names[i] == 'peaked-pendant') {
        y = 0;   // 吊灯挂在天花板上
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
        it.pop = 8;   // 点到时弹一下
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
      it.y = mouseY - offsetY;   // 吊灯只能左右移动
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
  if (posterMode || tutorialOpen) return;   // 海报模式和说明板打开时，键盘不起作用

  // H 重新打开使用说明板
  if (key == 'h' || key == 'H') {
    tutorialOpen = true;
    tutY = -500;
    tutSwing = 0.12;
    tutFromH = true;
    return;
  }

  // 删除选中的家具
  if ((keyCode == BACKSPACE || keyCode == DELETE) && selected != -1) {
    items.splice(selected, 1);
    selected = -1;
  }
  // W 换墙的颜色
  if (key == 'w' || key == 'W') {
    changeWall();
  }
  // F 换地板的颜色
  if (key == 'f' || key == 'F') {
    changeFloor();
  }
  // N 换一个新的租客要求（弹窗重新出现）
  if (key == 'n' || key == 'N') {
    currentRequest = random(requests);
    popupY = -320;
    popupOpen = true;
  }
}

// ---------- 弹窗 ----------
function drawPopup() {
  // 背景变暗
  noStroke();
  fill(44, 44, 52, 120);
  rect(0, 0, width, height);

  // 弹窗往下滑：每一帧走剩下距离的 15%，越接近越慢
  popupY = popupY + (140 - popupY) * 0.15;

  let x = 270;
  let y = popupY;
  let w = 460;
  let h = 270;

  // 钴蓝色外框
  fill('#237FC9');
  rect(x, y, w, h, 20);

  // 奶油色内框
  fill('#F7F3E8');
  rect(x + 12, y + 12, w - 24, h - 24, 12);

  // 顶部粉色条纹
  fill('#F8C6DD');
  for (let sx = x + 30; sx < x + w - 30; sx = sx + 24) {
    rect(sx, y + 12, 12, 28);
  }

  // 标题
  fill('#2C2C34');
  textStyle(BOLD);
  textSize(12);
  text('NEW REQUEST FROM A RENTER', x + 34, y + 70);

  // 租客要求（文字太长会自动换行）
  fill('#237FC9');
  textSize(24);
  text(currentRequest, x + 34, y + 84, w - 68, 70);
  textStyle(NORMAL);

  // 按钮：鼠标经过时变红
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

  // 红色圆形 NEW 贴纸
  fill('#E62E2E');
  circle(x + w - 10, y + 8, 64);
  fill('#F7F3E8');
  textSize(14);
  text('NEW!', x + w - 10, y + 8);

  textAlign(LEFT, BASELINE);
  textStyle(NORMAL);
}
// ---------- 按钮 ----------
// 鼠标是不是在按钮上
function overButton(b) {
  return mouseX > b.x && mouseX < b.x + b.w && mouseY > b.y && mouseY < b.y + b.h;
}

// 画一个品牌风格的按钮：圆角、没有边框，鼠标经过时变色
function drawButton(b, label, col) {
  // 弹一下：pop 越大，按钮画得越大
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
      fill('#2C2C34');   // 红色按钮：鼠标经过时变黑
    } else {
      fill('#E62E2E');   // 其他按钮：鼠标经过时变红
    }
  } else {
    fill(col);
  }
  // 只有 DONE 按钮加黑色边框，其他按钮没有边框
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

// ---------- 海报 ----------
function drawPoster() {
  noStroke();

  // 不加边框，房间铺满整张海报
  // UZOOM logo：左上角的奶油色标签
  fill('#F7F3E8');
  rect(0, 0, 226, 74, 0, 0, 16, 0);
  fill('#237FC9');
  textStyle(BOLD);
  textSize(46);
  text('UZOOM', 18, 56);

  // 红色 MY ROOM 贴纸
  fill('#E62E2E');
  circle(width - 90, 95, 104);
  fill('#F7F3E8');
  textSize(17);
  textAlign(CENTER, CENTER);
  text('MY\nROOM', width - 90, 95);
  textAlign(LEFT, BASELINE);

  // 房间下面的钴蓝色色带
  fill('#237FC9');
  rect(0, roomHeight, width, 96);
  fill('#F7F3E8');
  textSize(22);
  text('ZOOM INTO YOUR UNIQUE SPACE', 36, roomHeight + 40);
  textStyle(NORMAL);
  textSize(14);
  text('Designed for: ' + currentRequest, 36, roomHeight + 66);

  // 右边：随机打分（实心星 = 得到的分数）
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

  // 色带底部的粉色条纹
  fill('#F8C6DD');
  for (let x = 0; x < width; x = x + 40) {
    rect(x, roomHeight + 88, 20, 8);
  }

  // 下面放按钮的区域（不会存进海报）
  fill('#F7F3E8');
  rect(0, roomHeight + 96, width, height - roomHeight - 96);
  drawButton(saveBtn, 'SAVE POSTER', '#27A868');
  drawButton(newBtn, 'NEW ROOM', '#237FC9');
}

// ---------- 重新开始 ----------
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

// ---------- 换墙色 / 换地板色：随机，而且一定和现在不一样 ----------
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

// ---------- 画一件家具：会弹跳，也可以左右翻转 ----------
function drawItem(it) {
  let g = it.pop;   // pop 越大，家具画得越大
  if (it.flipped) {
    // 左右翻转：先把原点移到家具的右边，再把 x 方向反过来
    push();
    translate(it.x + it.w, it.y);
    scale(-1, 1);
    image(images[it.type], -g, -g, it.w + g * 2, it.h + g * 2);
    pop();
  } else {
    image(images[it.type], it.x - g, it.y - g, it.w + g * 2, it.h + g * 2);
  }
}

// ---------- 夜间模式 ----------
function drawNight() {
  // 深蓝色半透明的一层，盖住整个房间
  noStroke();
  fill(27, 31, 70, 170);
  rect(0, 0, width, roomHeight);

  // 每一盏灯：先画一圈圈暖黄色的光，再把灯画在最上面，让灯是亮的
  for (let i = 0; i < items.length; i++) {
    let it = items[i];
    let name = names[it.type];
    if (name == 'lamp' || name == 'pendant' || name == 'peaked-pendant') {
      let lx = it.x + it.w / 2;
      let ly = it.y + it.h * 0.8;      // 吊灯：光在下面的灯泡
      if (name == 'lamp') {
        ly = it.y + it.h * 0.25;       // 台灯：光在灯罩那里
      }
      // 很多个很淡的圆叠在一起：越靠中间叠得越多、越亮，往外慢慢变淡，看起来就是扩散的光
      fill(255, 210, 140, 4);
      for (let r = 320; r > 0; r = r - 4) {
        circle(lx, ly, r);
      }
      drawItem(it);
    }
  }
}

// ---------- 使用说明板：像挂历一样挂在钉子上 ----------
function drawTutorial() {
  // 背景变暗
  noStroke();
  fill(44, 44, 52, 120);
  rect(0, 0, width, height);

  // 往下掉：和弹窗一样，每一帧走剩下距离的 15%
  tutY = tutY + (160 - tutY) * 0.15;
  // 左右摆动：用 sin 来回摆，幅度每一帧变小一点，最后停下来
  tutSwing = tutSwing * 0.96;
  let angle = sin(frameCount * 0.12) * tutSwing;

  let w = 420;
  let h = 430;
  let nailX = width / 2;
  let nailY = tutY - 70;   // 钉子在板子上方 70 像素

  push();
  translate(nailX, nailY);   // 把原点移到钉子，板子绕着钉子转
  rotate(angle);

  // 两条挂绳
  stroke('#2C2C34');
  strokeWeight(3);
  line(0, 0, -w / 2 + 60, 70);
  line(0, 0, w / 2 - 60, 70);
  noStroke();

  // 板子（下面的坐标都是相对于钉子的位置）
  let x = -w / 2;
  let y = 70;
  fill('#237FC9');                 // 钴蓝色外框
  rect(x, y, w, h, 16);
  fill('#F7F3E8');                 // 奶油色的纸
  rect(x + 12, y + 40, w - 24, h - 52, 8);

  // 挂历顶部：红色横条 + 一排装订圈
  fill('#E62E2E');
  rect(x, y, w, 40, 16, 16, 0, 0);
  fill('#F7F3E8');
  for (let i = 0; i < 8; i++) {
    circle(x + 45 + i * 47, y + 20, 12);
  }

  // 标题
  fill('#237FC9');
  textStyle(BOLD);
  textSize(30);
  textAlign(CENTER, BASELINE);
  text('HOW TO PLAY', 0, y + 90);

  // 玩法：左边粉色小标签，右边说明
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

  // GOT IT 按钮（跟着板子一起摆）
  let bx = -80;
  let by = y + h - 66;
  tutBtn.x = nailX + bx;   // 记下按钮在画面上的位置，用来判断有没有点到
  tutBtn.y = nailY + by;
  if (overButton(tutBtn)) {
    fill('#E62E2E');
  } else {
    fill('#27A868');
  }
  rect(bx, by, 160, 46, 23);   // 没有边框
  fill('#F7F3E8');
  textStyle(BOLD);
  textSize(16);
  textAlign(CENTER, CENTER);
  text('GOT IT!', 0, by + 23);

  // 钉子
  fill('#2C2C34');
  circle(0, 0, 14);

  pop();
  textAlign(LEFT, BASELINE);
  textStyle(NORMAL);
}

// ---------- 鼠标是不是在家具栏第 i 件家具的图片上 ----------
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


// 点导航或按钮时，平滑滚到页面里对应的那一块
// （p5 编辑器把网页放在一个小窗口 iframe 里，普通的 #链接 在里面跳不动，所以用这个函数）
function goTo(id) {
  document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}
