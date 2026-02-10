/* ═══════════════════════════════════════════════
   🚀 QR GENERÁTOR - FLOTILA EDITION JAVASCRIPT
   Funkce uložené v proměnných pro zkrácení kódu
   ═══════════════════════════════════════════════ */

// ═══ GLOBÁLNÍ PROMĚNNÉ ═══
let qrInstance = null;
let history = JSON.parse(localStorage.getItem('qrHistory')) || [];
let currentData = '';
let currentType = '';

// ═══ ŠABLONY FORMULÁŘŮ (ZKRÁCENÉ POMOCÍ PROMĚNNÝCH) ═══
const templates = {
    url: () => `
        <div class="form-group">
            <label>🌐 Zadej URL:</label>
            <input type="url" id="input-url" placeholder="https://example.com" value="https://">
        </div>
    `,
    
    text: () => `
        <div class="form-group">
            <label>📝 Zadej text:</label>
            <textarea id="input-text" rows="5" placeholder="Tvůj text zde..."></textarea>
        </div>
    `,
    
    contact: () => `
        <div class="form-group">
            <label>👤 Jméno:</label>
            <input type="text" id="input-name" placeholder="Jan Novák">
        </div>
        <div class="form-group">
            <label>🏢 Firma:</label>
            <input type="text" id="input-org" placeholder="Hvězdná Flotila">
        </div>
        <div class="form-group">
            <label>📞 Telefon:</label>
            <input type="tel" id="input-phone" placeholder="+420 123 456 789">
        </div>
        <div class="form-group">
            <label>📧 Email:</label>
            <input type="email" id="input-email" placeholder="admiral@flotila.cz">
        </div>
        <div class="form-group">
            <label>📍 Adresa:</label>
            <input type="text" id="input-address" placeholder="Praha 1, Česká republika">
        </div>
        <div class="form-group">
            <label>🌐 Web:</label>
            <input type="url" id="input-web" placeholder="https://flotila.cz">
        </div>
    `,
    
    wifi: () => `
        <div class="form-group">
            <label>📡 Název WiFi (SSID):</label>
            <input type="text" id="input-ssid" placeholder="Flotila-WiFi">
        </div>
        <div class="form-group">
            <label>🔒 Typ zabezpečení:</label>
            <select id="input-security">
                <option value="WPA2">WPA2-Personal</option>
                <option value="WPA">WPA-Personal</option>
                <option value="WPA3">WPA3-Personal</option>
                <option value="WPA2-EAP">WPA2-Enterprise (EAP)</option>
                <option value="WPA3-EAP">WPA3-Enterprise (EAP)</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Bez zabezpečení</option>
            </select>
        </div>
        <div class="form-group" id="wifi-password-group">
            <label>🔑 Heslo:</label>
            <input type="text" id="input-password" placeholder="tajneheslo123">
        </div>
        <div class="form-group">
            <label>👁️ Skrytá síť:</label>
            <select id="input-hidden">
                <option value="false">Ne</option>
                <option value="true">Ano</option>
            </select>
        </div>
    `,
    
    email: () => `
        <div class="form-group">
            <label>📧 Email adresa:</label>
            <input type="email" id="input-email-addr" placeholder="admiral@flotila.cz">
        </div>
        <div class="form-group">
            <label>📋 Předmět:</label>
            <input type="text" id="input-subject" placeholder="Důležitá zpráva">
        </div>
        <div class="form-group">
            <label>💬 Zpráva:</label>
            <textarea id="input-body" rows="4" placeholder="Text zprávy..."></textarea>
        </div>
    `,
    
    phone: () => `
        <div class="form-group">
            <label>📞 Telefonní číslo:</label>
            <input type="tel" id="input-phone-num" placeholder="+420 123 456 789">
        </div>
        <div class="form-group">
            <label>👤 Jméno kontaktu (volitelné):</label>
            <input type="text" id="input-phone-name" placeholder="Jan Novák">
        </div>
    `,
    
    sms: () => `
        <div class="form-group">
            <label>📱 Telefonní číslo:</label>
            <input type="tel" id="input-sms-num" placeholder="+420 123 456 789">
        </div>
        <div class="form-group">
            <label>💬 Zpráva:</label>
            <textarea id="input-sms-msg" rows="3" placeholder="Text SMS..."></textarea>
        </div>
    `
};

// ═══ FUNKCE PRO VYTVOŘENÍ DAT (ZKRÁCENÉ) ═══
const dataBuilders = {
    url: () => getId('input-url').value,
    text: () => getId('input-text').value,
    
    contact: () => {
        const v = (id) => getId(id).value || '';
        return `BEGIN:VCARD
VERSION:3.0
FN:${v('input-name')}
ORG:${v('input-org')}
TEL;TYPE=CELL:${v('input-phone')}
EMAIL:${v('input-email')}
ADR:;;${v('input-address')};;;
URL:${v('input-web')}
END:VCARD`;
    },
    
    wifi: () => {
        const s = getId('input-ssid').value;
        const t = getId('input-security').value;
        const p = getId('input-password').value;
        const h = getId('input-hidden').value;
        return `WIFI:T:${t};S:${s};P:${p};H:${h};;`;
    },
    
    email: () => {
        const e = getId('input-email-addr').value;
        const s = encodeURIComponent(getId('input-subject').value);
        const b = encodeURIComponent(getId('input-body').value);
        return `mailto:${e}?subject=${s}&body=${b}`;
    },
    
    phone: () => {
        const n = getId('input-phone-num').value;
        const name = getId('input-phone-name').value;
        if (name) {
            return `BEGIN:VCARD
VERSION:3.0
FN:${name}
TEL;TYPE=CELL:${n}
END:VCARD`;
        }
        return `tel:${n}`;
    },
    
    sms: () => {
        const n = getId('input-sms-num').value;
        const m = getId('input-sms-msg').value;
        return `smsto:${n}:${m}`;
    }
};

// ═══ ZKRÁCENÉ POMOCNÉ FUNKCE ═══
const getId = (id) => document.getElementById(id);
const show = (el) => el.classList.remove('hidden');
const hide = (el) => el.classList.add('hidden');
const clear = (el) => el.innerHTML = '';

// ═══ ZOBRAZENÍ FORMULÁŘE ═══
const showForm = (type) => {
    const content = getId('dynamicContent');
    content.innerHTML = templates[type]();
    
    // Listener pro WiFi heslo
    if (type === 'wifi') {
        getId('input-security').addEventListener('change', (e) => {
            const pwd = getId('wifi-password-group');
            pwd.style.display = e.target.value === 'nopass' ? 'none' : 'block';
        });
    }
};

// ═══ GENEROVÁNÍ QR KÓDU ═══
const generateQR = () => {
    const type = getId('qrTypeSelect').value;
    
    // Validace
    if (!dataBuilders[type]) {
        alert('❌ Neplatný typ QR kódu!');
        return;
    }
    
    const data = dataBuilders[type]();
    
    if (!data || data.trim() === '') {
        alert('⚠️ Vyplň všechna povinná pole!');
        return;
    }
    
    currentData = data;
    currentType = type;
    
    // Vymazat starý QR
    const qrCode = getId('qrCode');
    clear(qrCode);
    
    // Nastavení QR
    const size = parseInt(getId('qrSize').value);
    const correction = getId('qrCorrection').value;
    const darkColor = getId('qrDarkColor').value;
    const lightColor = getId('qrLightColor').value;
    
    // Vytvoření QR kódu
    qrInstance = new QRCode(qrCode, {
        text: data,
        width: size,
        height: size,
        colorDark: darkColor,
        colorLight: lightColor,
        correctLevel: QRCode.CorrectLevel[correction]
    });
    
    // Zobrazit výsledek
    show(getId('qrResult'));
    getId('qrResult').scrollIntoView({ behavior: 'smooth' });
    
    // Přidat do historie
    addToHistory(type, data);
};

// ═══ STAŽENÍ QR KÓDU ═══
const downloadQR = () => {
    const canvas = getId('qrCode').querySelector('canvas');
    if (!canvas) {
        alert('❌ Nejdříve vygeneruj QR kód!');
        return;
    }
    
    // Vytvoření odkazu pro stažení
    const link = document.createElement('a');
    link.download = `QR-${currentType}-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    
    alert('✅ QR kód stažen!');
};

// ═══ KOPÍROVÁNÍ QR KÓDU ═══
const copyQR = async () => {
    const canvas = getId('qrCode').querySelector('canvas');
    if (!canvas) {
        alert('❌ Nejdříve vygeneruj QR kód!');
        return;
    }
    
    try {
        // Konverze canvas na blob
        canvas.toBlob(async (blob) => {
            await navigator.clipboard.write([
                new ClipboardItem({ 'image/png': blob })
            ]);
            alert('✅ QR kód zkopírován do schránky!');
        });
    } catch (err) {
        alert('❌ Nepodařilo se zkopírovat QR kód!');
    }
};

// ═══ HISTORIE ═══
const addToHistory = (type, data) => {
    const item = {
        id: Date.now(),
        type,
        data,
        date: new Date().toLocaleString('cs-CZ')
    };
    
    history.unshift(item);
    if (history.length > 20) history.pop(); // Max 20 položek
    
    localStorage.setItem('qrHistory', JSON.stringify(history));
    renderHistory();
};

const renderHistory = () => {
    const list = getId('historyList');
    
    if (history.length === 0) {
        list.innerHTML = '<p style="text-align:center; opacity:0.6;">📭 Žádná historie</p>';
        return;
    }
    
    list.innerHTML = history.map(item => `
        <div class="history-item" onclick="loadHistory(${item.id})">
            <div class="history-info">
                <div class="history-type">${getTypeIcon(item.type)} ${getTypeName(item.type)}</div>
                <div class="history-data">${truncate(item.data, 50)}</div>
                <div style="font-size:0.8rem; opacity:0.5; margin-top:0.3rem;">${item.date}</div>
            </div>
            <button class="history-delete" onclick="deleteHistory(${item.id}, event)">🗑️</button>
        </div>
    `).join('');
};

const loadHistory = (id) => {
    const item = history.find(h => h.id === id);
    if (!item) return;
    
    // Nastavit typ
    getId('qrTypeSelect').value = item.type;
    showForm(item.type);
    
    // Vyplnit data podle typu
    setTimeout(() => {
        fillFormData(item.type, item.data);
        generateQR();
    }, 100);
};

const fillFormData = (type, data) => {
    switch(type) {
        case 'url':
            getId('input-url').value = data;
            break;
        case 'text':
            getId('input-text').value = data;
            break;
        case 'contact':
            const getVCard = (field) => {
                const match = data.match(new RegExp(`${field}:(.*?)(\n|$)`));
                return match ? match[1] : '';
            };
            getId('input-name').value = getVCard('FN');
            getId('input-org').value = getVCard('ORG');
            getId('input-phone').value = getVCard('TEL;TYPE=CELL');
            getId('input-email').value = getVCard('EMAIL');
            getId('input-address').value = getVCard('ADR').replace(/^;;|;;;$/g, '');
            getId('input-web').value = getVCard('URL');
            break;
        case 'wifi':
            const getWiFi = (field) => {
                const match = data.match(new RegExp(`${field}:(.*?);`));
                return match ? match[1] : '';
            };
            getId('input-ssid').value = getWiFi('S');
            getId('input-security').value = getWiFi('T');
            getId('input-password').value = getWiFi('P');
            getId('input-hidden').value = getWiFi('H');
            break;
        case 'email':
            const emailMatch = data.match(/mailto:(.*?)(?:\?|$)/);
            const subjectMatch = data.match(/subject=([^&]*)/);
            const bodyMatch = data.match(/body=([^&]*)/);
            getId('input-email-addr').value = emailMatch ? emailMatch[1] : '';
            getId('input-subject').value = subjectMatch ? decodeURIComponent(subjectMatch[1]) : '';
            getId('input-body').value = bodyMatch ? decodeURIComponent(bodyMatch[1]) : '';
            break;
        case 'phone':
            if (data.startsWith('BEGIN:VCARD')) {
                const phoneMatch = data.match(/TEL;TYPE=CELL:(.*?)(\n|$)/);
                const nameMatch = data.match(/FN:(.*?)(\n|$)/);
                getId('input-phone-num').value = phoneMatch ? phoneMatch[1] : '';
                getId('input-phone-name').value = nameMatch ? nameMatch[1] : '';
            } else {
                getId('input-phone-num').value = data.replace('tel:', '');
            }
            break;
        case 'sms':
            const smsMatch = data.match(/smsto:(.*?):(.*)/);
            if (smsMatch) {
                getId('input-sms-num').value = smsMatch[1];
                getId('input-sms-msg').value = smsMatch[2];
            }
            break;
    }
};

const deleteHistory = (id, event) => {
    event.stopPropagation();
    if (confirm('🗑️ Opravdu smazat tuto položku?')) {
        history = history.filter(h => h.id !== id);
        localStorage.setItem('qrHistory', JSON.stringify(history));
        renderHistory();
    }
};

const clearAllHistory = () => {
    if (confirm('🗑️ Opravdu smazat celou historii?')) {
        history = [];
        localStorage.setItem('qrHistory', JSON.stringify(history));
        renderHistory();
    }
};

// ═══ POMOCNÉ FUNKCE ═══
const getTypeIcon = (type) => {
    const icons = {
        url: '🌐', text: '📝', contact: '👤', 
        wifi: '📡', email: '📧', phone: '📞', sms: '💬'
    };
    return icons[type] || '❓';
};

const getTypeName = (type) => {
    const names = {
        url: 'URL', text: 'Text', contact: 'Kontakt',
        wifi: 'WiFi', email: 'Email', phone: 'Telefon', sms: 'SMS'
    };
    return names[type] || type;
};

const truncate = (str, len) => str.length > len ? str.substring(0, len) + '...' : str;

// ═══ UPDATE NÁHLEDŮ BAREV ═══
const updateColorPreview = (inputId, previewId) => {
    const color = getId(inputId).value;
    getId(previewId).style.backgroundColor = color;
};

// ═══ INICIALIZACE ═══
document.addEventListener('DOMContentLoaded', () => {
    // Výchozí formulář
    showForm('url');
    
    // Event listenery
    getId('qrTypeSelect').addEventListener('change', (e) => showForm(e.target.value));
    getId('generateBtn').addEventListener('click', generateQR);
    getId('downloadBtn').addEventListener('click', downloadQR);
    getId('copyBtn').addEventListener('click', copyQR);
    getId('clearHistoryBtn').addEventListener('click', clearAllHistory);
    
    // Update náhledů barev
    getId('qrDarkColor').addEventListener('input', () => updateColorPreview('qrDarkColor', 'darkPreview'));
    getId('qrLightColor').addEventListener('input', () => updateColorPreview('qrLightColor', 'lightPreview'));
    
    // Inicializace náhledů
    updateColorPreview('qrDarkColor', 'darkPreview');
    updateColorPreview('qrLightColor', 'lightPreview');
    
    // Načíst historii
    renderHistory();
    
    // Enter pro generování
    document.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
            generateQR();
        }
    });
});