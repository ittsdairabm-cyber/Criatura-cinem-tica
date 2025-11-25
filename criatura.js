// Paleta de colores coherente
let colNaveBase = "#B8131E";
let colNaveCabina = "#060606";
let colNaveDetalles = "#63EAF3";
let colNube = "rgba(255,255,255,0.5)";

// Movimiento nave
let x, y, vx, vy;
let tamaño = 50;
let colorActual = colNaveBase;

// Nube (zona de colisión)
let nubeX, nubeY, nubeW, nubeH;

// Día / noche
let tiempo = 0;
let dayFactor = 1;
let nightFactor = 0;
let skyDay, skyNight;
let mont1Day, mont1Night;
let mont2Day, mont2Night;
let mont3Day, mont3Night;

// Estrellas
let estrellas = [];

// Estela luminosa de la nave
let estela = [];

// Parallax montañas
let offset1 = 0;
let offset2 = 0;
let offset3 = 0;

// Botón reiniciar
let botonReiniciar;

function setup() {
  createCanvas(windowWidth, windowHeight);
  frameRate(40);

  // Colores para interpolar día/noche
  skyDay  = color("#87CEEB");
  skyNight = color("#020818");

  mont1Day = color("#42693F");
  mont1Night = color("#1A2B1A");

  mont2Day = color("#378437");
  mont2Night = color("#18441A");

  mont3Day = color("#7FD768");
  mont3Night = color("#315F2F");

  // Estado inicial nave
  reiniciarNave();

  // Nube + estrellas
  calcularNube();
  crearEstrellas();

  // Botón reinicio
  botonReiniciar = createButton("Reiniciar");
  botonReiniciar.position(20, 20);
  botonReiniciar.mousePressed(reiniciarNave);
}

function draw() {
  // Día / noche automático
  tiempo += 0.003;
  dayFactor = (sin(tiempo) + 1) / 2; // 0–1 (1 = día)
  nightFactor = 1 - dayFactor;

  dibujarMontañas(); // incluye estrellas + parallax
  dibujarNube();

  // Movimiento nave
  x += vx;
  y += vy;

  // Colisión con bordes → rebote + mutación
  if (x < tamaño / 2 || x > width - tamaño / 2) {
    vx *= -1;
    mutar("borde");
  }

  if (y < tamaño / 2 || y > height - tamaño / 2) {
    vy *= -1;
    mutar("borde");
  }

  // Colisión con nube
  if (x > nubeX && x < nubeX + nubeW &&
      y > nubeY && y < nubeY + nubeH) {
    mutar("nube");
  }

  // Dibujar estela luminosa
  dibujarEstela();

  // Dibujar nave
  push();
  translate(x, y);

  // CUERPO PRINCIPAL (ovalo)
  noStroke();
  fill(colorActual);
  ellipse(0, 0, tamaño * 1.6, tamaño);

  // CABINA
  fill(colNaveCabina);
  ellipse(0, -tamaño * 0.25, tamaño * 0.6);

  // ALETAS
  fill(colNaveDetalles);
  triangle(-tamaño * 0.8, 0, -tamaño * 0.3, tamaño * 0.4, -tamaño * 0.2, 0);
  triangle(tamaño * 0.8, 0, tamaño * 0.3, tamaño * 0.4, tamaño * 0.2, 0);

  // LUZ inferior
  fill(255, 230);
  ellipse(0, tamaño * 0.3, tamaño * 0.4, tamaño * 0.2);

  pop();

  // Actualizar estela con la posición actual
  actualizarEstela();
}

// ----------------------------------------------------
// FUNCIÓN DE MUTACIÓN (colisiones)
// ----------------------------------------------------
function mutar(tipo) {
  if (tipo === "borde") {
    colorActual = colNaveDetalles; // Cambia color
    tamaño = 60;                   // Crece
    vx *= 1.05;                    // Acelera suave
    vy *= 1.05;
  }

  if (tipo === "nube") {
    colorActual = "#B0E4FF";       // Azul claro
    tamaño = 45;                   // Más compacta
    vx *= 0.95;                    // Se ralentiza
    vy *= 0.95;
  }
}

// ----------------------------------------------------
// FONDO: cielo + estrellas + montañas con PARALLAX
// ----------------------------------------------------
function dibujarMontañas() {
  // Cielo interpolado día/noche
  let skyCol = lerpColor(skyNight, skyDay, dayFactor);
  background(skyCol);

  // Estrellas solo visibles de noche
  dibujarEstrellas();

  noStroke();

  // Actualizar offsets parallax
  offset1 = (offset1 - 0.2) % width;
  offset2 = (offset2 - 0.4) % width;
  offset3 = (offset3 - 0.7) % width;

  // Montaña lejana
  let m1Color = lerpColor(mont1Night, mont1Day, dayFactor);
  fill(m1Color);
  push();
  translate(offset1, 0);
  triangle(-width * 0.3, height,
           width * 0.2, height * 0.45,
           width * 0.8, height);
  triangle(width * 0.7, height,
           width * 1.2, height * 0.45,
           width * 1.8, height);
  pop();

  // Montaña intermedia
  let m2Color = lerpColor(mont2Night, mont2Day, dayFactor);
  fill(m2Color);
  push();
  translate(offset2, 0);
  triangle(-width * 0.2, height,
           width * 0.35, height * 0.4,
           width * 0.9, height);
  triangle(width * 0.6, height,
           width * 1.2, height * 0.4,
           width * 1.8, height);
  pop();

  // Montaña cercana
  let m3Color = lerpColor(mont3Night, mont3Day, dayFactor);
  fill(m3Color);
  push();
  translate(offset3, 0);
  triangle(-width * 0.2, height,
           width * 0.5, height * 0.5,
           width * 1.1, height);
  triangle(width * 0.6, height,
           width * 1.3, height * 0.5,
           width * 1.9, height);
  pop();
}

// ----------------------------------------------------
// NUBE — ZONA DE COLISIÓN
// ----------------------------------------------------
function dibujarNube() {
  fill(colNube);
  noStroke();
  ellipse(nubeX, nubeY + nubeH * 0.2, nubeW * 0.7, nubeH * 0.5);
  ellipse(nubeX + nubeW * 0.3, nubeY, nubeW * 0.8, nubeH * 0.6);
  ellipse(nubeX + nubeW * 0.6, nubeY + nubeH * 0.25, nubeW * 0.6, nubeH * 0.45);
}

function calcularNube() {
  nubeW = width * 0.18;
  nubeH = height * 0.12;
  nubeX = width * 0.45;
  nubeY = height * 0.25;
}

// ----------------------------------------------------
// ESTRELLAS ANIMADAS
// ----------------------------------------------------
function crearEstrellas() {
  estrellas = [];
  let num = 90;
  for (let i = 0; i < num; i++) {
    let sx = random(width);
    let sy = random(height * 0.6); // solo en el cielo
    let sz = random(1.5, 3.5);
    let fase = random(TWO_PI);
    estrellas.push({ x: sx, y: sy, size: sz, fase: fase });
  }
}

function dibujarEstrellas() {
  noStroke();
  for (let s of estrellas) {
    // Brillo que parpadea + solo visible de noche
    let brillo = map(sin(tiempo * 3 + s.fase), -1, 1, 80, 255);
    let alpha = brillo * nightFactor; // casi 0 de día
    fill(255, alpha);
    ellipse(s.x, s.y, s.size, s.size);
  }
}

// ----------------------------------------------------
// ESTELA LUMINOSA DETRÁS DE LA NAVE
// ----------------------------------------------------
function actualizarEstela() {
  estela.push({ x: x, y: y });
  if (estela.length > 40) {
    estela.shift();
  }
}

function dibujarEstela() {
  noStroke();
  for (let i = 0; i < estela.length; i++) {
    let p = estela[i];
    // Más antiguo = más transparente y pequeño
    let t = i / estela.length;
    let alpha = map(t, 0, 1, 30, 180);
    let sizeTrail = tamaño * 1.0 * t;

    fill(255, alpha);
    ellipse(p.x, p.y, sizeTrail, sizeTrail * 0.7);
  }
}

// ----------------------------------------------------
// REINICIAR NAVE (botón)
// ----------------------------------------------------
function reiniciarNave() {
  x = width / 2;
  y = height / 2;
  vx = 3;
  vy = 2;
  tamaño = 50;
  colorActual = colNaveBase;
  estela = [];
  tiempo = 0;
  offset1 = offset2 = offset3 = 0;
}

// ----------------------------------------------------
// Ajustar cuando cambie el tamaño de la ventana
// ----------------------------------------------------
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  calcularNube();
  crearEstrellas();
}
