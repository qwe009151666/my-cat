// Загрузка данных или значения по умолчанию
let data = JSON.parse(localStorage.getItem('catSave')) || {
    food: 80, energy: 70, mood: 90, affection: 0, level: 1
};

let state = 'idle';
const canvas = document.getElementById('catCanvas');
const ctx = canvas.getContext('2d');

const sprite = new Image();
sprite.src = 'assets/cat_sprite.png'; 

// Сетка спрайта 4x4 (кадры и эмоции)
const framesX = 4; 
const framesY = 4; 

let frameIndex = 0;
setInterval(() => { frameIndex = (frameIndex + 1) % framesX; }, 250);

function getStateRow() {
    if (state === 'sleeping' || data.energy < 20) return 3; // Sleep (ряд 4)
    if (data.food < 30 || data.mood < 30) return 2;        // Sad (ряд 3)
    if (data.food > 75 && data.mood > 75) return 1;        // Happy (ряд 2)
    return 0; // Idle (ряд 1)
}

function save() {
    localStorage.setItem('catSave', JSON.stringify(data));
    document.getElementById('food').innerText = Math.round(data.food);
    document.getElementById('energy').innerText = Math.round(data.energy);
    document.getElementById('mood').innerText = Math.round(data.mood);
    document.getElementById('affection').innerText = Math.round(data.affection);
    document.getElementById('level').innerText = data.level;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (sprite.complete && sprite.naturalWidth > 0) {
        // Авто-расчет размера одного кадра на основе размера картинки
        const sw = sprite.naturalWidth / framesX;
        const sh = sprite.naturalHeight / framesY;
        
        const sx = frameIndex * sw;
        const sy = getStateRow() * sh;

        ctx.drawImage(sprite, sx, sy, sw, sh, 0, 0, 250, 250);
    }
    requestAnimationFrame(draw);
}

// Эффект сердечек
function pet(event) {
    data.affection += 10;
    if (data.affection >= 100) {
        data.affection = 0;
        data.level++;
    }
    
    const h = document.createElement('div');
    h.innerHTML = '❤️';
    h.className = 'floating-heart';
    h.style.left = (event.clientX || 150) + 'px';
    h.style.top = (event.clientY || 150) + 'px';
    document.getElementById('effect-layer').appendChild(h);
    setTimeout(() => h.remove(), 1000);
    save();
}

function feed() { data.food = Math.min(100, data.food + 15); save(); }
function play() { data.mood = Math.min(100, data.mood + 15); data.energy = Math.max(0, data.energy - 10); save(); }
function sleepAction() {
    state = 'sleeping';
    save();
    setTimeout(() => { state = 'idle'; data.energy = 100; save(); }, 4000);
}

// Постепенное снижение показателей
setInterval(() => {
    if (state !== 'sleeping') {
        data.food = Math.max(0, data.food - 1);
        data.energy = Math.max(0, data.energy - 0.5);
        save();
    }
}, 5000);

sprite.onload = () => { save(); draw(); };