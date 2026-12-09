(() => {
  const $ = (id) => document.getElementById(id);
  const scene = $("teaserScene");
  let game = null;
  let roadFrame = 0;
  let clockTimer = 0;
  let lastClockMs = 0;

  function button(label, fn, cls = "primary") {
    const b = document.createElement("button");
    b.className = cls;
    b.textContent = label;
    b.onclick = fn;
    return b;
  }

  function openTeaser() {
    stopClock();
    game = {
      time: 300,
      phase: "intro",
      started: false,
      route: "",
      roadLives: 3,
      mazeLives: 3,
      mazeStep: 0,
      mazeHits: 0,
      roadLane: 1,
      roadObstacles: [],
      roadStart: 0,
      roadSpawn: 0,
      roadLast: 0,
      roadRunning: false,
    };
    ["start", "create", "play", "recap"].forEach((id) => $(id).classList.add("hidden"));
    $("hud").classList.add("hidden");
    $("phoneBtn").classList.add("hidden");
    $("teaser").classList.remove("hidden");
    $("teaserHud").classList.add("hidden");
    renderIntro();
  }

  function closeTeaser() {
    stopClock();
    stopRoad();
    $("teaser").classList.add("hidden");
    show("start");
  }

  function clockLabel() {
    const seconds = Math.abs(game.time);
    const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
    const rest = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${game.time < 0 ? "−" : ""}${minutes}:${rest}`;
  }

  function renderHud() {
    $("teaserTime").textContent = clockLabel();
    const lives = game.phase === "maze" ? game.mazeLives : game.roadLives;
    const label = game.phase === "maze" ? "Labirin" : "Perjalanan";
    $("teaserLives").textContent = `${label}: ${"❤️".repeat(lives)}${"🖤".repeat(3 - lives)}`;
    $("teaserHud").classList.toggle("hidden", !game.started);
  }

  function startClock() {
    stopClock();
    lastClockMs = Date.now();
    clockTimer = window.setInterval(tickClock, 1000);
  }

  function tickClock() {
    if (!game || !game.started || game.phase === "ending") {
      stopClock();
      return;
    }
    const now = Date.now();
    const elapsed = Math.floor((now - lastClockMs) / 1000);
    if (elapsed < 1) return;
    game.time -= elapsed;
    lastClockMs += elapsed * 1000;
    renderHud();
  }

  function stopClock() {
    if (clockTimer) window.clearInterval(clockTimer);
    clockTimer = 0;
  }

  function setScene(title, description) {
    scene.innerHTML = "";
    const card = document.createElement("div");
    card.className = "teaser-card";
    const h = document.createElement("h2");
    h.textContent = title;
    const p = document.createElement("p");
    p.className = "teaser-copy";
    p.textContent = description;
    card.append(h, p);
    scene.appendChild(card);
    return card;
  }

  function renderIntro() {
    game.phase = "intro";
    scene.innerHTML = `
      <div class="teaser-room">
        <div class="room-window">☀️</div>
        <div class="room-clock">07:55</div>
        <div class="bed">
          <svg class="mc-wake" viewBox="0 0 200 100" role="img" aria-label="Mahasiswa tertidur lalu melompat bangun">
            <g class="mc-body">
              <path d="M104 56 Q129 49 151 59 L180 69 Q187 74 180 81 L149 77 L115 74Z" fill="#34384e" stroke="#181624" stroke-width="2"/>
              <path d="M61 49 Q78 39 111 47 L132 64 L119 79 L78 72 L62 64Z" fill="#3b82f6" stroke="#172747" stroke-width="2"/>
              <path d="M67 52 Q83 44 98 50 L105 60 L78 66Z" fill="#e7edf7"/>
              <path d="M75 64 Q62 70 53 73 L47 68 L64 56" fill="none" stroke="#d7a47d" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M90 69 Q101 79 116 78" fill="none" stroke="#d7a47d" stroke-width="8" stroke-linecap="round"/>
              <ellipse cx="49" cy="52" rx="19" ry="17" fill="#d7a47d" stroke="#5d392d" stroke-width="2"/>
              <path d="M31 51 Q28 32 47 30 Q65 30 68 45 L60 42 L54 46 L47 40 L39 46Z" fill="#30231e" stroke="#211814" stroke-width="2"/>
              <path d="M40 53 Q43 50 46 53 M53 53 Q56 50 59 53" fill="none" stroke="#35251e" stroke-width="2" stroke-linecap="round"/>
              <path d="M47 61 Q52 64 57 60" fill="none" stroke="#8b4e43" stroke-width="1.7" stroke-linecap="round"/>
              <path d="M34 70 L47 75" stroke="#d7a47d" stroke-width="6" stroke-linecap="round"/>
            </g>
            <path d="M76 84 h39" stroke="#fff" stroke-opacity=".65" stroke-width="3" stroke-linecap="round"/>
          </svg>
          <i>ZZZ</i>
        </div>
        <div class="room-alarm">⏰</div>
      </div>
      <div class="teaser-card">
        <h2>Hari pertama. Dosen killer. Kamu telat bangun.</h2>
        <p class="teaser-copy">Alarm tidak berbunyi. Kelas mulai lima menit lagi. Lompat dari kasur!</p>
        <button class="primary" id="teaserWake">Bangun! ▶</button>
      </div>`;
    $("teaserWake").onclick = () => {
      $("teaserWake").disabled = true;
      game.started = true;
      startClock();
      renderHud();
      const bed = scene.querySelector(".bed");
      bed.classList.add("jump");
      window.setTimeout(renderPrep, 850);
    };
  }

  const prepOptions = [
    { title: "🚿 Mandi dulu", cost: 180, text: "Mandi cepat. Cepat menurut standar orang yang baru bangun." },
    { title: "🍞 Makan dulu", cost: 120, text: "Roti dua gigitan. Yang ketiga jatuh ke lantai." },
    { title: "🚿🍞 Mandi, makan, lalu berangkat", cost: 360, text: "Kamu sempat mandi dan makan. Soal tepat waktu, kita lihat nanti." },
    { title: "👕 Ganti baju dan langsung berangkat", cost: 60, text: "Kancing salah lubang, tapi kamu sudah bergerak." },
  ];

  function renderPrep() {
    game.phase = "prep";
    renderHud();
    const card = setScene("Kamar kos · 07:55", "Sisa waktu sebelum kelas dimulai. Apa yang kamu lakukan?");
    const choices = document.createElement("div");
    choices.className = "teaser-choices";
    prepOptions.forEach((option) => {
      const b = button(option.title, () => {
        game.time -= option.cost;
        game.prepText = option.text;
        renderTransport();
      }, "opt");
      choices.appendChild(b);
    });
    card.appendChild(choices);
  }

  function renderTransport(message = "") {
    game.phase = "transport";
    renderHud();
    const card = setScene("Di depan kos · Sepeda karbomu mogok", message || `${game.prepText || ""} Mesin sepeda cuma batuk sekali. Kampus menunggu.`);
    const choices = document.createElement("div");
    choices.className = "teaser-choices";
    choices.append(
      button("🦶 Starter pakai kaki (10% nyala, gagal −20 detik)", tryKick, "opt"),
      button("🏃 Lari ke kampus (3 menit)", () => startRoad("lari", 180), "opt"),
      button("📱 Pesan Gojek (20% dapat, tiap gagal −1 menit)", tryRide, "opt"),
      button("😶 Pasrah — biarkan kelas berjalan tanpamu", () => ending("ending4"), "opt"),
    );
    card.appendChild(choices);
  }

  function tryKick() {
    game.time -= 20;
    if (Math.random() < 0.1) {
      game.time -= 60;
      startRoad("sepeda karbo", 0);
    } else {
      renderTransport("Starter-mu berbunyi “tek”. Mesinnya tetap mati. Waktu berjalan; coba lagi atau pilih cara lain.");
    }
  }

  function tryRide() {
    game.time -= 60;
    if (Math.random() < 0.2) {
      game.time -= 120;
      startRoad("Gojek", 0);
    } else {
      renderTransport("Driver belum ada yang mengambil pesanan. Satu menit lewat. Coba pesan lagi atau ganti cara.");
    }
  }

  function startRoad(route, travelTime) {
    game.route = route;
    game.time -= travelTime;
    game.phase = "road";
    game.roadLives = 3;
    game.roadLane = 1;
    game.roadObstacles = [];
    game.roadStart = performance.now();
    game.roadSpawn = game.roadStart + 650;
    game.roadLast = game.roadStart;
    game.roadRunning = true;
    renderRoad();
  }

  function renderRoad() {
    renderHud();
    scene.innerHTML = "";
    const card = document.createElement("div");
    card.className = "teaser-card";
    const h = document.createElement("h2");
    h.textContent = `${game.route} · Hindari rintangan`;
    const p = document.createElement("p");
    p.className = "teaser-copy";
    p.textContent = "Geser jalur dengan tombol atau tombol panah. Tiga tabrakan mengakhiri perjalanan.";
    const canvas = document.createElement("canvas");
    canvas.id = "roadCanvas";
    canvas.width = 360;
    canvas.height = 190;
    canvas.setAttribute("aria-label", "Mini game menghindari rintangan");
    const controls = document.createElement("div");
    controls.className = "road-controls";
    [-1, 0, 1].forEach((delta) => {
      const label = delta < 0 ? "◀ Kiri" : delta > 0 ? "Kanan ▶" : "Tengah";
      controls.appendChild(button(label, () => moveLane(delta), "ghost"));
    });
    card.append(h, p, canvas, controls);
    scene.appendChild(card);
    window.addEventListener("keydown", onRoadKey);
    roadFrame = requestAnimationFrame(drawRoad);
  }

  function onRoadKey(event) {
    if (!game || !game.roadRunning) return;
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") moveLane(-1);
    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") moveLane(1);
  }

  function moveLane(delta) {
    if (!game || !game.roadRunning) return;
    game.roadLane = Math.max(0, Math.min(2, game.roadLane + delta));
  }

  function drawRoad(now) {
    if (!game || !game.roadRunning) return;
    const canvas = $("roadCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dt = Math.min(now - game.roadLast, 50);
    game.roadLast = now;
    if (now >= game.roadSpawn) {
      game.roadObstacles.push({ lane: Math.floor(Math.random() * 3), y: -24, icon: Math.random() < 0.5 ? "🚶" : "🕳️", hit: false });
      game.roadSpawn = now + 800 + Math.random() * 350;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#182033";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#34364c";
    ctx.beginPath();
    ctx.moveTo(75, 0); ctx.lineTo(285, 0); ctx.lineTo(350, 190); ctx.lineTo(10, 190); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ffffff55";
    ctx.setLineDash([12, 9]);
    ctx.lineWidth = 2;
    [145, 215].forEach((x) => { ctx.beginPath(); ctx.moveTo(180 + (x - 180) * 0.25, 0); ctx.lineTo(x, 190); ctx.stroke(); });
    ctx.setLineDash([]);
    game.roadObstacles.forEach((obstacle) => {
      obstacle.y += dt * 0.19;
      const x = 110 + obstacle.lane * 70;
      ctx.font = "24px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(obstacle.icon, x, obstacle.y);
      if (!obstacle.hit && obstacle.y > 132 && obstacle.y < 162 && obstacle.lane === game.roadLane) {
        obstacle.hit = true;
        game.roadLives -= 1;
        game.time -= 20;
        renderHud();
        if (game.roadLives <= 0) {
          stopRoad();
          ending("ending3");
        }
      }
    });
    game.roadObstacles = game.roadObstacles.filter((item) => item.y < 205);
    ctx.font = "28px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(game.route === "lari" ? "🏃" : game.route === "Gojek" ? "🛵" : "🚲", 110 + game.roadLane * 70, 174);
    if (now - game.roadStart > 16000) {
      stopRoad();
      renderRoadDone();
      return;
    }
    roadFrame = requestAnimationFrame(drawRoad);
  }

  function stopRoad() {
    if (roadFrame) cancelAnimationFrame(roadFrame);
    roadFrame = 0;
    if (game) game.roadRunning = false;
    window.removeEventListener("keydown", onRoadKey);
  }

  function renderRoadDone() {
    game.phase = "roadDone";
    renderHud();
    const card = setScene("Sampai di kampus", "Kamu berhasil melewati perjalanan. Tapi gedung kelasnya masih seperti labirin.");
    card.appendChild(button("Cari ruang kelas ▶", () => startMaze(), "primary"));
  }

  const laneNames = ["Kiri", "Tengah", "Kanan"];
  const laneEvents = ["rombongan mahasiswa", "gerobak kebersihan", "tumpukan kardus"];

  function startMaze() {
    game.phase = "maze";
    game.mazeStep = 0;
    game.mazeHits = 0;
    game.mazeLives = 3;
    renderMaze();
  }

  function renderMaze(message = "") {
    game.phase = "maze";
    renderHud();
    if (game.mazeStep >= 8) {
      resolveArrival();
      return;
    }
    game.hazardLane = Math.floor(Math.random() * 3);
    game.hazardText = laneEvents[Math.floor(Math.random() * laneEvents.length)];
    const card = setScene(`Labirin gedung · Belokan ${game.mazeStep + 1}/8`, message || "Tiga lorong bercabang. Pilih jalur dan hindari orang-orang yang lalu-lalang.");
    const paths = document.createElement("div");
    paths.className = "maze-paths";
    laneNames.forEach((name, lane) => {
      const occupied = lane === game.hazardLane;
      const b = button(`${occupied ? "🚧" : "✨"} Jalur ${name}${occupied ? ` · ${game.hazardText}` : " · kosong"}`, () => chooseMazeLane(lane), "maze-path");
      b.classList.toggle("crowded", occupied);
      paths.appendChild(b);
    });
    card.appendChild(paths);
    const hint = document.createElement("p");
    hint.className = "note";
    hint.textContent = "Lorong yang ramai terlihat sebelum kamu memilih. Setiap belokan memakan 10 detik.";
    card.appendChild(hint);
  }

  function chooseMazeLane(lane) {
    game.time -= 10;
    if (lane === game.hazardLane) {
      game.mazeLives -= 1;
      game.mazeHits += 1;
      if (game.mazeLives <= 0) {
        ending("ending2");
        return;
      }
      game.mazeStep += 1;
      renderMaze(`Aduh! Kamu menabrak ${game.hazardText}. Satu hati hilang.`);
      return;
    }
    game.mazeStep += 1;
    renderMaze("Lorong aman. Kamu lanjut mencari papan nomor kelas.");
  }

  function resolveArrival() {
    if (game.time <= -90 * 60) ending("secret");
    else if (game.time <= -5 * 60) ending("ending1c");
    else if (game.time <= 0) ending("ending1b");
    else ending("ending1a");
  }

  const endings = {
    ending1a: ["Ending 1A · Datang tepat waktu", "Kamu tiba sebelum kelas dimulai. Pak Hartono belum datang. Kamu duduk, membuka buku, dan berpura-pura memang selalu serapi ini."],
    ending1b: ["Ending 1B · Dosen sudah datang", "Pak Hartono sudah di kelas, tapi belum mulai mengajar. “Hari pertama saja terlambat?” Tegurannya singkat, tapi membekas."],
    ending1c: ["Ending 1C · Diusir dari kelas", "Kuliah sudah dimulai. Pak Hartono melihatmu di ambang pintu, menunjuk keluar, lalu melanjutkan materi seolah tak terjadi apa-apa."],
    secret: ["Secret Ending · Kelas sudah bubar", "Kamu akhirnya sampai. Ruangan kosong, papan sudah dihapus, dan petugas kebersihan bertanya kamu mencari siapa."],
    ending2: ["Ending 2 · Salah lorong", "Tiga kali menabrak orang di lorong. Satpam gedung mengantarmu keluar sebelum kamu membuat korban keempat."],
    ending3: ["Ending 3 · Perjalanan kacau", "Tiga kali kena rintangan. Kamu selamat, tapi tidak sanggup melanjutkan perjalanan ke kelas."],
    ending4: ["Ending 4 · Pasrah", "Kamu duduk kembali di kamar. Hari pertama kuliah dimulai dengan keputusan untuk tidak memulai hari pertama kuliah."],
  };

  function ending(id) {
    stopClock();
    stopRoad();
    game.phase = "ending";
    renderHud();
    const [title, text] = endings[id];
    const card = setScene(title, text);
    card.appendChild(button("🔁 Coba lagi", openTeaser, "primary"));
    card.appendChild(button("Kembali ke beranda", closeTeaser, "ghost wide"));
  }

  $("teaserBtn").addEventListener("click", openTeaser);
  $("teaserHome").addEventListener("click", closeTeaser);
})();
