let budgetBulanan = 600000;
let limitHarian = 20000;
let terpakaiHariIni = 0;
let riwayat = [];
let alarmInterval;

function formatRp(angka) {
  return 'Rp ' + angka.toLocaleString('id-ID');
}

function bunyikanBeep() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(880, ctx.currentTime);
  gain.gain.setValueAtTime(0.2, ctx.currentTime);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.25);
}

function updateUI() {
  const sisa = Math.max(0, limitHarian - terpakaiHariIni);
  const sisaBulan = Math.max(0, budgetBulanan - terpakaiHariIni);
  const persen = Math.min(100, (terpakaiHariIni / limitHarian) * 100);

  document.getElementById('limitHarianDisplay').innerText = formatRp(limitHarian);
  document.getElementById('terpakaiDisplay').innerText = formatRp(terpakaiHariIni);
  document.getElementById('sisaHarianDisplay').innerText = formatRp(sisa);
  document.getElementById('totalBulananDisplay').innerText = formatRp(budgetBulanan);
  document.getElementById('sisaBulananDisplay').innerText = formatRp(sisaBulan);
  
  const bar = document.getElementById('progressBar');
  bar.style.width = persen + '%';

  const badge = document.getElementById('statusBadge');
  const btnQris = document.getElementById('btnQris');
  const btnTransfer = document.getElementById('btnTransfer');
  const btnPaksa = document.getElementById('btnPaksa');

  if (terpakaiHariIni >= limitHarian) {
    bar.style.backgroundColor = '#EA4B8E';
    badge.className = 'badge-habis';
    badge.innerText = 'Status: Limit Habis';

    btnQris.disabled = true;
    btnTransfer.disabled = true;
    btnQris.className = 'btn-locked';
    btnTransfer.className = 'btn-locked';
    btnQris.innerText = 'QRIS Terkunci';
    btnTransfer.innerText = 'Transfer Terkunci';

    btnPaksa.classList.remove('hidden');
  } else {
    bar.style.backgroundColor = '#FFE962';
    badge.className = 'badge-aman';
    badge.innerText = 'Status: Aman';

    btnQris.disabled = false;
    btnTransfer.disabled = false;
    btnQris.className = 'btn-primary';
    btnTransfer.className = 'btn-secondary';
    btnQris.innerText = 'Bayar via QRIS';
    btnTransfer.innerText = 'Transfer Bank';

    btnPaksa.classList.add('hidden');
  }

  const listEl = document.getElementById('listRiwayat');
  if (riwayat.length === 0) {
    listEl.innerHTML = '<p class="empty-state">Belum ada transaksi hari ini. Pertahankan!</p>';
  } else {
    let htmlRiwayat = '';
    for (let i = 0; i < riwayat.length; i++) {
      const item = riwayat[i];
      htmlRiwayat += '<div class="riwayat-item">' +
        '<div>' +
          '<p style="font-size:13px; font-weight:700;">' + item.nama + '</p>' +
          '<p style="font-size:11px; color:#64748b;">Via ' + item.metode + '</p>' +
        '</div>' +
        '<span style="font-size:13px; font-weight:800; color:#EA4B8E;">-' + formatRp(item.nominal) + '</span>' +
      '</div>';
    }
    listEl.innerHTML = htmlRiwayat;
  }
}

function setBudget() {
  const val = parseInt(document.getElementById('inputBulanan').value);
  if (val && val > 0) {
    budgetBulanan = val;
    limitHarian = Math.floor(budgetBulanan / 30);
    updateUI();
  }
}

function prosesJajan(metode) {
  const nama = document.getElementById('namaJajan').value || 'Jajan Harian';
  const nominal = parseInt(document.getElementById('nominalJajan').value);

  if (!nominal || nominal <= 0) {
    alert('Masukin nominal jajannya dulu!');
    return;
  }

  if (terpakaiHariIni + nominal > limitHarian) {
    triggerAlarm();
    return;
  }

  terpakaiHariIni += nominal;
  riwayat.unshift({ nama: nama, nominal: nominal, metode: metode });
  
  document.getElementById('namaJajan').value = '';
  document.getElementById('nominalJajan').value = '';
  updateUI();
}

function triggerAlarm() {
  document.getElementById('alarmModal').classList.remove('hidden');
  document.getElementById('alarmBox').classList.add('shake-alarm');
  bunyikanBeep();
  alarmInterval = setInterval(bunyikanBeep, 600);
}

function tutupAlarm() {
  document.getElementById('alarmModal').classList.add('hidden');
  document.getElementById('alarmBox').classList.remove('shake-alarm');
  clearInterval(alarmInterval);
}

function resetHari() {
  terpakaiHariIni = 0;
  riwayat = [];
  updateUI();
}

function bukaModalLogin() {
  document.getElementById('loginModal').classList.remove('hidden');
}

function tutupModalLogin() {
  document.getElementById('loginModal').classList.add('hidden');
}

function prosesLogin() {
  const nama = document.getElementById('inputNamaUser').value.trim();
  const jurusan = document.getElementById('inputJurusanUser').value.trim();

  if (!nama) {
    alert('Masukin nama panggilanmu dulu ya!');
    return;
  }

  document.getElementById('userAvatar').innerText = nama.charAt(0).toUpperCase();
  document.getElementById('userNameDisplay').innerText = nama;
  document.getElementById('userRoleDisplay').innerText = jurusan || 'Mahasiswa Aktif';
  document.getElementById('greetingTitle').innerText = 'Halo, ' + nama + ' 👋';

  tutupModalLogin();
}

const daftarTipsHemat = [
  "Terapkan aturan 24 jam: kalau pengen beli sesuatu, tunggu besok. Kalau besok udah nggak pengen, berarti cuma lapar mata!",
  "Bawa botol minum 1 liter ke kampus bisa ngirit Rp 5.000 - Rp 10.000 sehari. Sebulan udah kebeli kuota!",
  "Masak nasi sendiri di kosan, terus beli lauknya aja di warteg. Bisa hemat hampir 40% uang makan!",
  "Manfaatin promo student discount (Spotify, YouTube, software) dan Wi-Fi kampus biar kuota pribadi awet.",
  "Pisahin uang jajan harian di e-wallet khusus, sisanya taruh di rekening yang nggak ada mobile banking-nya!"
];

function cekEnterAi(event) {
  if (event.key === 'Enter') {
    kirimPesanAi();
  }
}

function tanyaCepat(teks) {
  document.getElementById('inputAiChat').value = teks;
  kirimPesanAi();
}

function kirimPesanAi() {
  const inputEl = document.getElementById('inputAiChat');
  const pesan = inputEl.value.trim();
  if (!pesan) return;

  const chatBox = document.getElementById('aiChatBox');
  chatBox.innerHTML += '<div class="ai-bubble user">' + pesan + '</div>';
  inputEl.value = '';

  const sisaHariIni = Math.max(0, limitHarian - terpakaiHariIni);
  const teksKecil = pesan.toLowerCase();
  let balasan = '';

  if (teksKecil.includes('cukup') || teksKecil.includes('beli') || teksKecil.includes('makan') || teksKecil.includes('jajan')) {
    if (sisaHariIni <= 0) {
      balasan = 'Waduh, jatah hari ini udah <b>Rp 0</b>! Mending tahan dulu sampai besok atau masak mie di kosan ya 🙏';
    } else if (sisaHariIni < 15000) {
      balasan = 'Sisa jatahmu tinggal <b>' + formatRp(sisaHariIni) + '</b>. Masih cukup buat gorengan, es teh, atau nasi warteg hemat!';
    } else {
      balasan = 'Sisa jatahmu masih aman di <b>' + formatRp(sisaHariIni) + '</b>! Cukup banget buat makan siang + es kopi susu sachet.';
    }
  } else if (teksKecil.includes('tips') || teksKecil.includes('hemat') || teksKecil.includes('saran')) {
    const acak = Math.floor(Math.random() * daftarTipsHemat.length);
    balasan = '💡 ' + daftarTipsHemat[acak];
  } else if (teksKecil.includes('bokek') || teksKecil.includes('habis') || teksKecil.includes('kurang')) {
    balasan = 'Sabar ya pejuang akhir bulan! Fokus habisin stok makanan di kosan dulu dan hindari buka aplikasi e-commerce 😉';
  } else {
    balasan = 'Dengan budget bulanan <b>' + formatRp(budgetBulanan) + '</b>, batas amanmu <b>' + formatRp(limitHarian) + '/hari</b>. Sekarang sisa jatahmu <b>' + formatRp(sisaHariIni) + '</b>. Mau minta <i>tips hemat</i>?';
  }

  setTimeout(function() {
    chatBox.innerHTML += '<div class="ai-bubble bot">' + balasan + '</div>';
    chatBox.scrollTop = chatBox.scrollHeight;
  }, 300);

  chatBox.scrollTop = chatBox.scrollHeight;
}

updateUI();