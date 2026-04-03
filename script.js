


const CATS = [
  { id: 'crime',     label: 'Segurança Pública', icon: '👮', desc: 'Violência, furtos, tráfico' },
  { id: 'saude',     label: 'Saúde',              icon: '🏥', desc: 'Irregularidades em serviços' },
  { id: 'urbano',    label: 'Urbanismo',           icon: '🏗️', desc: 'Obras, iluminação, vias' },
  { id: 'ambiente',  label: 'Meio Ambiente',       icon: '🌳', desc: 'Poluição, desmatamento' },
  { id: 'corrupcao', label: 'Corrupção',           icon: '⚖️', desc: 'Desvio de verbas públicas' },
  { id: 'transito',  label: 'Trânsito',            icon: '🚦', desc: 'Acidentes, infrações' },
];


let step    = 1;
let catSel  = null;
let files   = [];
let toastTimeout;


document.addEventListener('DOMContentLoaded', () => {
  renderCategories();
  setupUpload();
  setupSearchEnter();
});


function renderCategories() {
  const grid = document.getElementById('categoryGrid');
  if (!grid) return;

  grid.innerHTML = CATS.map(c => `
    <div class="cat-card" onclick="selCat(this, '${c.id}')" data-id="${c.id}">
      <div class="cat-check">
        <svg width="10" height="10" fill="none" viewBox="0 0 10 10">
          <path d="M2 5l2.5 2.5L8 3" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="cat-icon">${c.icon}</div>
      <div class="cat-name">${c.label}</div>
    </div>
  `).join('');
}


function setupUpload() {
  const dz = document.getElementById('dropzone');
  const fi = document.getElementById('fileInput');
  if (!dz || !fi) return;

  dz.onclick    = () => fi.click();
  fi.onchange   = e  => addFiles(e.target.files);

  dz.ondragover = e => { e.preventDefault(); dz.classList.add('drag'); };
  dz.ondragleave = () => dz.classList.remove('drag');
  dz.ondrop     = e => {
    e.preventDefault();
    dz.classList.remove('drag');
    addFiles(e.dataTransfer.files);
  };
}


function setupSearchEnter() {
  const input = document.getElementById('inputBusca');
  if (input) {
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') buscarProtocolo();
    });
  }
}


function selCat(el, id) {
  document.querySelectorAll('.cat-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  catSel = id;
}


function addFiles(list) {
  Array.from(list).forEach(f => {
    if (files.length >= 3) {
      showToast('Limite de 3 arquivos atingido.');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      showToast(`"${f.name}" excede 10 MB.`);
      return;
    }
    files.push(f);
  });
  renderFiles();
}

function removeFile(name) {
  files = files.filter(f => f.name !== name);
  renderFiles();
}

function fmtSize(bytes) {
  if (bytes < 1024)            return bytes + ' B';
  if (bytes < 1024 * 1024)     return (bytes / 1024).toFixed(0) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function fileIcon(name) {
  const ext = name.split('.').pop().toLowerCase();
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return '🖼️';
  if (['mp4', 'mov', 'avi'].includes(ext))                  return '🎬';
  if (ext === 'pdf')                                        return '📄';
  return '📎';
}

function renderFiles() {
  const list = document.getElementById('fileList');
  if (!list) return;

  list.innerHTML = files.map(f => `
    <div class="file-item">
      <div class="file-item-icon">${fileIcon(f.name)}</div>
      <div class="file-item-info">
        <div class="file-item-name">${f.name}</div>
        <div class="file-item-size">${fmtSize(f.size)}</div>
      </div>
      <button class="file-item-remove" type="button" onclick="removeFile('${f.name.replace(/'/g, "\\'")}')">×</button>
    </div>
  `).join('');
}


function goToStep(next) {

  if (next > step) {
    if (step === 1 && !catSel) {
      showToast('Selecione uma categoria.');
      return;
    }
    if (step === 2 && !document.getElementById('bairro').value.trim()) {
      showToast('O campo Bairro é obrigatório.');
      document.getElementById('bairro').focus();
      return;
    }
  }


  document.getElementById(`step-${step}`).classList.remove('active');
  document.getElementById(`si-${step}`).classList.remove('current');


  if (next > step) {
    document.getElementById(`si-${step}`).classList.add('done');
  } else {
    document.getElementById(`si-${step}`).classList.remove('done');
  }

  step = next;


  document.getElementById(`step-${step}`).classList.add('active');


  document.querySelectorAll('.step-item').forEach((el, i) => {
    el.classList.remove('current');
    if (i + 1 < step) el.classList.add('done');
    else el.classList.remove('done');
  });

  document.getElementById(`si-${step}`).classList.add('current');
  document.getElementById(`si-${step}`).classList.remove('done');


  ['sc-1', 'sc-2'].forEach((id, i) => {
    document.getElementById(id).classList.toggle('done', step > i + 1);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}


function switchTab(view, btn) {
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`${view}-view`).classList.add('active');
  btn.classList.add('active');
}


document.getElementById('denunciaForm').onsubmit = e => {
  e.preventDefault();

  const desc = document.getElementById('descricao').value.trim();
  if (!desc) {
    showToast('A descrição é obrigatória.');
    document.getElementById('descricao').focus();
    return;
  }

  const protocolo = `DS-${Math.floor(1000 + Math.random() * 9000)}`;
  const dados = {
    protocolo,
    categoria: catSel,
    bairro: document.getElementById('bairro').value,
    data: new Date().toLocaleDateString('pt-BR'),
    hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    status: 'Em triagem inicial',
    anexos: files.length,
  };

  localStorage.setItem(protocolo, JSON.stringify(dados));
  renderSuccess(protocolo);
};


function renderSuccess(protocolo) {
  const prefix = protocolo.slice(0, 3);
  const code   = protocolo.slice(3);

  document.getElementById('report-view').innerHTML = `
    <div class="card">
      <div class="success-container">
        <div class="success-icon-wrap">✅</div>
        <div class="success-label">Denúncia Registrada</div>
        <div class="success-title">Obrigado pela sua denúncia!</div>
        <div class="success-desc">
          Seu relato foi recebido com segurança. Guarde o protocolo abaixo para acompanhar a investigação.
        </div>
        <div class="protocol-box">
          <div class="protocol-label">Número do Protocolo</div>
          <div class="protocol-code"><span>${prefix}</span>${code}</div>
          <div class="protocol-warning">Anote este código. Você não conseguirá recuperá-lo.</div>
          <button class="copy-btn" onclick="copyProtocolo('${protocolo}', this)">
            <svg width="11" height="11" fill="none" viewBox="0 0 11 11">
              <rect x="4" y="4" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.2"/>
              <path d="M7 4V2a1 1 0 00-1-1H2a1 1 0 00-1 1v4a1 1 0 001 1h2" stroke="currentColor" stroke-width="1.2"/>
            </svg>
            Copiar protocolo
          </button>
        </div>
        <button class="btn btn-ghost" onclick="location.reload()">
          <svg width="14" height="14" fill="none" viewBox="0 0 14 14">
            <path d="M1 7A6 6 0 0112 4M13 7A6 6 0 012 10M1 3.5V7h3.5M13 10.5V7H9.5"
              stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          Nova Denúncia
        </button>
      </div>
    </div>`;
}


function copyProtocolo(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    btn.textContent = '✓ Copiado!';
    setTimeout(() => {
      btn.innerHTML = `
        <svg width="11" height="11" fill="none" viewBox="0 0 11 11">
          <rect x="4" y="4" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.2"/>
          <path d="M7 4V2a1 1 0 00-1-1H2a1 1 0 00-1 1v4a1 1 0 001 1h2" stroke="currentColor" stroke-width="1.2"/>
        </svg>
        Copiar protocolo`;
    }, 2000);
  });
}


function buscarProtocolo() {
  const cod    = document.getElementById('inputBusca').value.toUpperCase().trim();
  const result = document.getElementById('resultadoBusca');

  if (!cod) {
    showToast('Insira o código do protocolo.');
    return;
  }

  try {
    const dados = JSON.parse(localStorage.getItem(cod));

    if (dados) {
      result.innerHTML = `
        <div class="result-card">
          <div class="result-header">
            <div class="result-badge">📋</div>
            <div class="result-header-text">
              <h4>Protocolo ${dados.protocolo}</h4>
              <p>Registrado em ${dados.data} às ${dados.hora || '--:--'}</p>
            </div>
          </div>
          <div class="result-rows">
            <div class="result-row">
              <div class="result-row-label">Situação atual</div>
              <div class="result-row-value">
                <span class="status-badge">
                  <span style="width:6px;height:6px;background:#00c17c;border-radius:50%;display:inline-block;"></span>
                  ${dados.status}
                </span>
              </div>
            </div>
            <div class="result-row">
              <div class="result-row-label">Bairro</div>
              <div class="result-row-value">${dados.bairro || 'Não informado'}</div>
            </div>
            <div class="result-row">
              <div class="result-row-label">Arquivos enviados</div>
              <div class="result-row-value">${dados.anexos} arquivo(s)</div>
            </div>
          </div>
        </div>`;
    } else {
      result.innerHTML = `
        <div style="margin-top:20px;padding:16px;border-radius:12px;background:#fef2f2;border:1px solid #fecaca;font-size:14px;color:#991b1b;font-weight:500;">
          Protocolo <strong>${cod}</strong> não encontrado. Verifique o código e tente novamente.
        </div>`;
    }
  } catch (err) {
    result.innerHTML = `
      <div style="margin-top:20px;padding:16px;border-radius:12px;background:#fef2f2;border:1px solid #fecaca;font-size:14px;color:#991b1b;">
        Erro ao buscar o protocolo.
      </div>`;
  }
}


function showToast(msg) {
  let toast = document.getElementById('toast');

  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.style.cssText = [
      'position:fixed',
      'bottom:28px',
      'left:50%',
      'transform:translateX(-50%) translateY(20px)',
      'background:#0a1628',
      'color:white',
      'padding:12px 22px',
      'border-radius:100px',
      'font-size:14px',
      'font-weight:500',
      'box-shadow:0 8px 30px rgba(0,0,0,0.25)',
      'z-index:9999',
      'transition:all 0.3s ease',
      'opacity:0',
      'font-family:DM Sans,sans-serif',
      'white-space:nowrap',
    ].join(';');
    document.body.appendChild(toast);
  }

  toast.textContent = msg;
  toast.style.opacity = '1';
  toast.style.transform = 'translateX(-50%) translateY(0)';

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(10px)';
  }, 3000);
}
