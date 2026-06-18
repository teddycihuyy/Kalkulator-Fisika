const g = 9.8;
const k = 8.99e9; // konstanta Coulomb

// TAB SWITCHING
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.calc-box').forEach(b => b.classList.remove('show'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.tab).classList.add('show');
  });
});

function createInput(label, id, unit = '', type = 'number') {
  return `
    <div class="input-group">
      <label>${label}</label>
      <div class="input-row">
        <input type="${type}" class="input-field" id="${id}" step="any" placeholder="0">
        ${unit ? `<select class="unit-select" id="${id}_unit">${unit}</select>` : ''}
      </div>
    </div>
  `;
}

function showResult(type, value, steps) {
  const resultBox = document.getElementById(type + 'Result');
  resultBox.innerHTML = `
    <div class="result-label">Hasil:</div>
    <div class="result-value">${value}</div>
    <div class="result-steps">${steps}</div>
  `;
  resultBox.classList.add('show');
  document.getElementById(type + 'Error').classList.remove('show');
  saveToHistory(type, value, steps);
}

function showError(type, msg) {
  const errorBox = document.getElementById(type + 'Error');
  errorBox.textContent = msg;
  errorBox.classList.add('show');
  document.getElementById(type + 'Result').classList.remove('show');
}

function saveToHistory(type, value, steps) {
  const history = JSON.parse(localStorage.getItem('calcHistory') || '[]');
  history.unshift({
    type,
    value,
    steps,
    time: new Date().toLocaleString('id-ID')
  });
  if (history.length > 50) history.pop();
  localStorage.setItem('calcHistory', JSON.stringify(history));
}

// KINEMATIKA
document.getElementById('kinematikaFormula').addEventListener('change', updateKinematika);
function updateKinematika() {
  const f = document.getElementById('kinematikaFormula').value;
  const c = document.getElementById('kinematikaInputs');
  const info = document.getElementById('kinematikaInfo');
  
  if (f === 'glbb') {
    info.textContent = 'v = v₀ + at';
    c.innerHTML = createInput('Kecepatan Awal (v₀)', 'v0', '<option>m/s</option><option>km/h</option>') +
                  createInput('Percepatan (a)', 'a', '<option>m/s²</option>') +
                  createInput('Waktu (t)', 't', '<option>s</option><option>menit</option>');
  } else if (f === 'jarak') {
    info.textContent = 's = v₀t + ½at²';
    c.innerHTML = createInput('Kecepatan Awal (v₀)', 'v0', '<option>m/s</option>') +
                  createInput('Waktu (t)', 't', '<option>s</option>') +
                  createInput('Percepatan (a)', 'a', '<option>m/s²</option>');
  } else if (f === 'parabola') {
    info.textContent = 'h_max = (v₀² sin²θ) / 2g';
    c.innerHTML = createInput('Kecepatan Awal (v₀)', 'v0', '<option>m/s</option>') +
                  createInput('Sudut (θ)', 'theta', '<option>°</option>');
  } else if (f === 'jatuh') {
    info.textContent = 't = √(2h/g), v = gt';
    c.innerHTML = createInput('Ketinggian (h)', 'h', '<option>m</option>');
  }
}

function calcKinematika() {
  const f = document.getElementById('kinematikaFormula').value;
  try {
    if (f === 'glbb') {
      let v0 = parseFloat(document.getElementById('v0').value);
      const a = parseFloat(document.getElementById('a').value);
      let t = parseFloat(document.getElementById('t').value);
      if (isNaN(v0) || isNaN(a) || isNaN(t)) throw 'Input kosong';
      
      // Konversi unit
      if (document.getElementById('v0_unit').value === 'km/h') v0 = v0 / 3.6;
      if (document.getElementById('t_unit').value === 'menit') t = t * 60;
      
      const v = v0 + a * t;
      showResult('kinematika', `${v.toFixed(2)} m/s`, 
        `v = v₀ + at<br><strong>v = ${v0.toFixed(2)} + ${a} × ${t} = ${v.toFixed(2)} m/s</strong>`);
    } else if (f === 'jarak') {
      const v0 = parseFloat(document.getElementById('v0').value);
      const t = parseFloat(document.getElementById('t').value);
      const a = parseFloat(document.getElementById('a').value);
      if (isNaN(v0) || isNaN(t) || isNaN(a)) throw 'Input kosong';
      const s = v0 * t + 0.5 * a * t * t;
      showResult('kinematika', `${s.toFixed(2)} m`, 
        `s = v₀t + ½at²<br><strong>s = ${v0}×${t} + ½×${a}×${t}² = ${s.toFixed(2)} m</strong>`);
    } else if (f === 'parabola') {
      const v0 = parseFloat(document.getElementById('v0').value);
      const theta = parseFloat(document.getElementById('theta').value) * Math.PI / 180;
      if (isNaN(v0) || isNaN(theta)) throw 'Input kosong';
      const h = (v0 * v0 * Math.sin(theta) * Math.sin(theta)) / (2 * g);
      const jarak = (v0 * v0 * Math.sin(2 * theta)) / g;
      showResult('kinematika', `h_max = ${h.toFixed(2)} m, Jarak = ${jarak.toFixed(2)} m`, 
        `h_max = (v₀² sin²θ) / 2g<br><strong>h = (${v0}² × sin²${(theta*180/Math.PI).toFixed(1)}°) / ${2*g} = ${h.toFixed(2)} m</strong><br>Jarak mendatar: ${jarak.toFixed(2)} m`);
    } else if (f === 'jatuh') {
      const h = parseFloat(document.getElementById('h').value);
      if (isNaN(h)) throw 'Input kosong';
      const t = Math.sqrt(2 * h / g);
      const v = g * t;
      showResult('kinematika', `t = ${t.toFixed(2)} s, v = ${v.toFixed(2)} m/s`, 
        `t = √(2h/g) = √(${2*h}/${g}) = <strong>${t.toFixed(2)} s</strong><br>v = gt = ${g} × ${t.toFixed(2)} = <strong>${v.toFixed(2)} m/s</strong>`);
    }
  } catch (e) {
    showError('kinematika', e || 'Input tidak valid!');
  }
}

// DINAMIKA
document.getElementById('dinamikaFormula').addEventListener('change', updateDinamika);
function updateDinamika() {
  const f = document.getElementById('dinamikaFormula').value;
  const c = document.getElementById('dinamikaInputs');
  const info = document.getElementById('dinamikaInfo');
  
  if (f === 'newton2') {
    info.textContent = 'F = m × a';
    c.innerHTML = createInput('Massa (m)', 'm', '<option>kg</option><option>g</option>') +
                  createInput('Percepatan (a)', 'a', '<option>m/s²</option>');
  } else if (f === 'berat') {
    info.textContent = 'w = m × g (g = 9.8 m/s²)';
    c.innerHTML = createInput('Massa (m)', 'm', '<option>kg</option>');
  } else if (f === 'gesek') {
    info.textContent = 'f = μ × N';
    c.innerHTML = createInput('Koefisien Gesek (μ)', 'mu') +
                  createInput('Gaya Normal (N)', 'N', '<option>N</option>');
  } else if (f === 'momentum') {
    info.textContent = 'p = m × v';
    c.innerHTML = createInput('Massa (m)', 'm', '<option>kg</option>') +
                  createInput('Kecepatan (v)', 'v', '<option>m/s</option>');
  } else if (f === 'impuls') {
    info.textContent = 'I = F × Δt = Δp';
    c.innerHTML = createInput('Gaya (F)', 'F', '<option>N</option>') +
                  createInput('Selang Waktu (Δt)', 'dt', '<option>s</option>');
  }
}

function calcDinamika() {
  const f = document.getElementById('dinamikaFormula').value;
  try {
    if (f === 'newton2') {
      let m = parseFloat(document.getElementById('m').value);
      const a = parseFloat(document.getElementById('a').value);
      if (isNaN(m) || isNaN(a)) throw 'Input kosong';
      if (document.getElementById('m_unit').value === 'g') m = m / 1000;
      const F = m * a;
      showResult('dinamika', `${F.toFixed(2)} N`, `F = m × a<br><strong>F = ${m.toFixed(3)} × ${a} = ${F.toFixed(2)} N</strong>`);
    } else if (f === 'berat') {
      const m = parseFloat(document.getElementById('m').value);
      if (isNaN(m)) throw 'Input kosong';
      const w = m * g;
      showResult('dinamika', `${w.toFixed(2)} N`, `w = m × g<br><strong>w = ${m} × ${g} = ${w.toFixed(2)} N</strong>`);
    } else if (f === 'gesek') {
      const mu = parseFloat(document.getElementById('mu').value);
      const N = parseFloat(document.getElementById('N').value);
      if (isNaN(mu) || isNaN(N)) throw 'Input kosong';
      const f = mu * N;
      showResult('dinamika', `${f.toFixed(2)} N`, `f = μ × N<br><strong>f = ${mu} × ${N} = ${f.toFixed(2)} N</strong>`);
    } else if (f === 'momentum') {
      const m = parseFloat(document.getElementById('m').value);
      const v = parseFloat(document.getElementById('v').value);
      if (isNaN(m) || isNaN(v)) throw 'Input kosong';
      const p = m * v;
      showResult('dinamika', `${p.toFixed(2)} kg⋅m/s`, `p = m × v<br><strong>p = ${m} × ${v} = ${p.toFixed(2)} kg⋅m/s</strong>`);
    } else if (f === 'impuls') {
      const F = parseFloat(document.getElementById('F').value);
      const dt = parseFloat(document.getElementById('dt').value);
      if (isNaN(F) || isNaN(dt)) throw 'Input kosong';
      const I = F * dt;
      showResult('dinamika', `${I.toFixed(2)} N⋅s`, `I = F × Δt<br><strong>I = ${F} × ${dt} = ${I.toFixed(2)} N⋅s</strong>`);
    }
  } catch (e) {
    showError('dinamika', e || 'Input tidak valid!');
  }
}

// ENERGI
document.getElementById('energiFormula').addEventListener('change', updateEnergi);
function updateEnergi() {
  const f = document.getElementById('energiFormula').value;
  const c = document.getElementById('energiInputs');
  const info = document.getElementById('energiInfo');
  
  if (f === 'kinetik') {
    info.textContent = 'Ek = ½ × m × v²';
    c.innerHTML = createInput('Massa (m)', 'm', '<option>kg</option>') +
                  createInput('Kecepatan (v)', 'v', '<option>m/s</option>');
  } else if (f === 'potensial') {
    info.textContent = 'Ep = m × g × h';
    c.innerHTML = createInput('Massa (m)', 'm', '<option>kg</option>') +
                  createInput('Ketinggian (h)', 'h', '<option>m</option>');
  } else if (f === 'mekanik') {
    info.textContent = 'Em = Ek + Ep';
    c.innerHTML = createInput('Energi Kinetik (Ek)', 'ek', '<option>J</option>') +
                  createInput('Energi Potensial (Ep)', 'ep', '<option>J</option>');
  } else if (f === 'daya') {
    info.textContent = 'P = W / t';
    c.innerHTML = createInput('Usaha (W)', 'w', '<option>J</option>') +
                  createInput('Waktu (t)', 't', '<option>s</option>');
  } else if (f === 'usaha') {
    info.textContent = 'W = F × s × cosθ';
    c.innerHTML = createInput('Gaya (F)', 'F', '<option>N</option>') +
                  createInput('Jarak (s)', 's', '<option>m</option>') +
                  createInput('Sudut (θ)', 'theta', '<option>°</option>');
  }
}

function calcEnergi() {
  const f = document.getElementById('energiFormula').value;
  try {
    if (f === 'kinetik') {
      const m = parseFloat(document.getElementById('m').value);
      const v = parseFloat(document.getElementById('v').value);
      if (isNaN(m) || isNaN(v)) throw 'Input kosong';
      const Ek = 0.5 * m * v * v;
      showResult('energi', `${Ek.toFixed(2)} J`, `Ek = ½mv²<br><strong>Ek = ½ × ${m} × ${v}² = ${Ek.toFixed(2)} J</strong>`);
    } else if (f === 'potensial') {
      const m = parseFloat(document.getElementById('m').value);
      const h = parseFloat(document.getElementById('h').value);
      if (isNaN(m) || isNaN(h)) throw 'Input kosong';
      const Ep = m * g * h;
      showResult('energi', `${Ep.toFixed(2)} J`, `Ep = mgh<br><strong>Ep = ${m} × ${g} × ${h} = ${Ep.toFixed(2)} J</strong>`);
    } else if (f === 'mekanik') {
      const ek = parseFloat(document.getElementById('ek').value);
      const ep = parseFloat(document.getElementById('ep').value);
      if (isNaN(ek) || isNaN(ep)) throw 'Input kosong';
      const Em = ek + ep;
      showResult('energi', `${Em.toFixed(2)} J`, `Em = Ek + Ep<br><strong>Em = ${ek} + ${ep} = ${Em.toFixed(2)} J</strong>`);
    } else if (f === 'daya') {
      const w = parseFloat(document.getElementById('w').value);
      const t = parseFloat(document.getElementById('t').value);
      if (isNaN(w) || isNaN(t)) throw 'Input kosong';
      const P = w / t;
      showResult('energi', `${P.toFixed(2)} Watt`, `P = W / t<br><strong>P = ${w} / ${t} = ${P.toFixed(2)} W</strong>`);
    } else if (f === 'usaha') {
      const F = parseFloat(document.getElementById('F').value);
      const s = parseFloat(document.getElementById('s').value);
      const theta = parseFloat(document.getElementById('theta').value) * Math.PI / 180;
      if (isNaN(F) || isNaN(s) || isNaN(theta)) throw 'Input kosong';
      const W = F * s * Math.cos(theta);
      showResult('energi', `${W.toFixed(2)} J`, `W = F × s × cosθ<br><strong>W = ${F} × ${s} × cos(${(theta*180/Math.PI).toFixed(1)}°) = ${W.toFixed(2)} J</strong>`);
    }
  } catch (e) {
    showError('energi', e || 'Input tidak valid!');
  }
}

// GELOMBANG
document.getElementById('gelombangFormula').addEventListener('change', updateGelombang);
function updateGelombang() {
  const f = document.getElementById('gelombangFormula').value;
  const c = document.getElementById('gelombangInputs');
  const info = document.getElementById('gelombangInfo');
  
  if (f === 'frekuensi') {
    info.textContent = 'f = 1 / T';
    c.innerHTML = createInput('Periode (T)', 'T', '<option>s</option>');
  } else if (f === 'cepatrambat') {
    info.textContent = 'v = λ × f';
    c.innerHTML = createInput('Panjang Gelombang (λ)', 'lambda', '<option>m</option>') +
                  createInput('Frekuensi (f)', 'f', '<option>Hz</option>');
  } else if (f === 'periode') {
    info.textContent = 'T = 1 / f';
    c.innerHTML = createInput('Frekuensi (f)', 'f', '<option>Hz</option>');
  } else if (f === 'doppler') {
    info.textContent = "f' = f(v ± vo)/(v ± vs)";
    c.innerHTML = createInput('Frekuensi Sumber (f)', 'f', '<option>Hz</option>') +
                  createInput('Kecepatan Bunyi (v)', 'v', '<option>m/s</option>') +
                  createInput('Kecepatan Pengamat (vo)', 'vo', '<option>m/s</option>') +
                  createInput('Kecepatan Sumber (vs)', 'vs', '<option>m/s</option>');
  }
}

function calcGelombang() {
  const f = document.getElementById('gelombangFormula').value;
  try {
    if (f === 'frekuensi') {
      const T = parseFloat(document.getElementById('T').value);
      if (isNaN(T)) throw 'Input kosong';
      const freq = 1 / T;
      showResult('gelombang', `${freq.toFixed(3)} Hz`, `f = 1 / T<br><strong>f = 1 / ${T} = ${freq.toFixed(3)} Hz</strong>`);
    } else if (f === 'cepatrambat') {
      const lambda = parseFloat(document.getElementById('lambda').value);
      const freq = parseFloat(document.getElementById('f').value);
      if (isNaN(lambda) || isNaN(freq)) throw 'Input kosong';
      const v = lambda * freq;
      showResult('gelombang', `${v.toFixed(2)} m/s`, `v = λ × f<br><strong>v = ${lambda} × ${freq} = ${v.toFixed(2)} m/s</strong>`);
    } else if (f === 'periode') {
      const freq = parseFloat(document.getElementById('f').value);
      if (isNaN(freq)) throw 'Input kosong';
      const T = 1 / freq;
      showResult('gelombang', `${T.toFixed(3)} s`, `T = 1 / f<br><strong>T = 1 / ${freq} = ${T.toFixed(3)} s</strong>`);
    } else if (f === 'doppler') {
      const fs = parseFloat(document.getElementById('f').value);
      const v = parseFloat(document.getElementById('v').value);
      const vo = parseFloat(document.getElementById('vo').value);
      const vs = parseFloat(document.getElementById('vs').value);
      if (isNaN(fs) || isNaN(v) || isNaN(vo) || isNaN(vs)) throw 'Input kosong';
      const fp = fs * (v + vo) / (v - vs);
      showResult('gelombang', `${fp.toFixed(2)} Hz`, `f' = f(v + vo)/(v - vs)<br><strong>f' = ${fs}(${v} + ${vo})/(${v} - ${vs}) = ${fp.toFixed(2)} Hz</strong><br><small>*Asumsi saling mendekat</small>`);
    }
  } catch (e) {
    showError('gelombang', e || 'Input tidak valid!');
  }
}

// LISTRIK
document.getElementById('listrikFormula').addEventListener('change', updateListrik);
function updateListrik() {
  const f = document.getElementById('listrikFormula').value;
  const c = document.getElementById('listrikInputs');
  const info = document.getElementById('listrikInfo');
  
  if (f === 'ohm') {
    info.textContent = 'V = I × R';
    c.innerHTML = createInput('Arus (I)', 'I', '<option>A</option>') +
                  createInput('Hambatan (R)', 'R', '<option>Ω</option>');
  } else if (f === 'daya') {
    info.textContent = 'P = V × I';
    c.innerHTML = createInput('Tegangan (V)', 'V', '<option>V</option>') +
                  createInput('Arus (I)', 'I', '<option>A</option>');
  } else if (f === 'seri') {
    info.textContent = 'Rs = R₁ + R₂ + R₃';
    c.innerHTML = createInput('R₁', 'r1', '<option>Ω</option>') +
                  createInput('R₂', 'r2', '<option>Ω</option>') +
                  createInput('R₃ (opsional)', 'r3', '<option>Ω</option>');
  } else if (f === 'paralel') {
    info.textContent = '1/Rp = 1/R₁ + 1/R₂';
    c.innerHTML = createInput('R₁', 'r1', '<option>Ω</option>') +
                  createInput('R₂', 'r2', '<option>Ω</option>') +
                  createInput('R₃ (opsional)', 'r3', '<option>Ω</option>');
  } else if (f === 'coulomb') {
    info.textContent = 'F = k × q₁ × q₂ / r²';
    c.innerHTML = createInput('Muatan 1 (q₁)', 'q1', '<option>C</option>') +
                  createInput('Muatan 2 (q₂)', 'q2', '<option>C</option>') +
                  createInput('Jarak (r)', 'r', '<option>m</option>');
  }
}

function calcListrik() {
  const f = document.getElementById('listrikFormula').value;
  try {
    if (f === 'ohm') {
      const I = parseFloat(document.getElementById('I').value);
      const R = parseFloat(document.getElementById('R').value);
      if (isNaN(I) || isNaN(R)) throw 'Input kosong';
      const V = I * R;
      showResult('listrik', `${V.toFixed(2)} V`, `V = I × R<br><strong>V = ${I} × ${R} = ${V.toFixed(2)} V</strong>`);
    } else if (f === 'daya') {
      const V = parseFloat(document.getElementById('V').value);
      const I = parseFloat(document.getElementById('I').value);
      if (isNaN(V) || isNaN(I)) throw 'Input kosong';
      const P = V * I;
      showResult('listrik', `${P.toFixed(2)} Watt`, `P = V × I<br><strong>P = ${V} × ${I} = ${P.toFixed(2)} W</strong>`);
    } else if (f === 'seri') {
      const r1 = parseFloat(document.getElementById('r1').value);
      const r2 = parseFloat(document.getElementById('r2').value);
      const r3 = parseFloat(document.getElementById('r3').value) || 0;
      if (isNaN(r1) || isNaN(r2)) throw 'Input kosong';
      const Rs = r1 + r2 + r3;
      showResult('listrik', `${Rs.toFixed(2)} Ω`, `Rs = R₁ + R₂ + R₃<br><strong>Rs = ${r1} + ${r2} + ${r3} = ${Rs.toFixed(2)} Ω</strong>`);
    } else if (f === 'paralel') {
      const r1 = parseFloat(document.getElementById('r1').value);
      const r2 = parseFloat(document.getElementById('r2').value);
      const r3 = parseFloat(document.getElementById('r3').value) || Infinity;
      if (isNaN(r1) || isNaN(r2)) throw 'Input kosong';
      const Rp = 1 / (1/r1 + 1/r2 + (r3 !== Infinity ? 1/r3 : 0));
      showResult('listrik', `${Rp.toFixed(2)} Ω`, `1/Rp = 1/R₁ + 1/R₂ + 1/R₃<br><strong>Rp = ${Rp.toFixed(2)} Ω</strong>`);
    } else if (f === 'coulomb') {
      const q1 = parseFloat(document.getElementById('q1').value);
      const q2 = parseFloat(document.getElementById('q2').value);
      const r = parseFloat(document.getElementById('r').value);
      if (isNaN(q1) || isNaN(q2) || isNaN(r)) throw 'Input kosong';
      const F = k * q1 * q2 / (r * r);
      showResult('listrik', `${F.toExponential(2)} N`, `F = k × q₁ × q₂ / r²<br><strong>F = ${k.toExponential(2)} × ${q1} × ${q2} / ${r}² = ${F.toExponential(2)} N</strong>`);
    }
  } catch (e) {
    showError('listrik', e || 'Input tidak valid!');
  }
}

// MATEMATIKA
document.getElementById('matematikaFormula').addEventListener('change', updateMatematika);
function updateMatematika() {
  const f = document.getElementById('matematikaFormula').value;
  const c = document.getElementById('matematikaInputs');
  const info = document.getElementById('matematikaInfo');
  
  if (f === 'kuadrat') {
    info.textContent = 'x = (-b ± √(b²-4ac)) / 2a';
    c.innerHTML = createInput('a', 'a') + createInput('b', 'b') + createInput('c', 'c'
