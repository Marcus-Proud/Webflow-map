/*!
 * Webflow Destination Map
 * Hosta denna fil via Webflow Cloud / GitHub
 * Lägg sedan i en HTML Embed på sidan:
 *
 *   <link href="https://api.mapbox.com/mapbox-gl-js/v3.2.0/mapbox-gl.css" rel="stylesheet">
 *   <div id="wf-map-mount"></div>
 *   <script src="/din-path/map.js"></script>
 *
 * Konfigurera inställningarna i CONFIG-objektet nedan.
 */

(function () {

  /* ════════════════════════════════════════════════
     KONFIGURATION — ändra dessa värden
  ════════════════════════════════════════════════ */
  const CONFIG = {
    mapboxToken:        'pk.eyJ1IjoicHJvdWQtbWFyY3VzIiwiYSI6ImNtbTJndmk4NDA4ZXAycXBkdGM1bHZhN2wifQ.pz_hXpn3D0wpeY2cYHNFrw',       // pk.eyJ1...
    webflowSiteId:      '698efc0f2ce6e1819bf28c78',
    webflowApiToken:    '35e2f5360a9aa85430e56b619c3dd7d3d5499f00c017c5efca9107218c2b786a',  // read-only token
    collectionSlug:     'destinationer',

    // Karta
    mapStyle:           'mapbox://styles/mapbox/light-v11',
    defaultLat:         62.0,
    defaultLng:         15.0,
    defaultZoom:        5,

    // Utseende
    mapWidth:           '100%',
    mapHeight:          '600px',
    borderRadius:       '12px',
    accentColor:        '#E8441A',
    markerDefaultColor: '#E8441A',
    popupBg:            '#ffffff',
    popupText:          '#1a1a1a',

    // ID på mount-elementet i HTML Embed
    mountId:            'wf-map-mount',
  };

  /* ════════════════════════════════════════════════
     INJEKTERA CSS
  ════════════════════════════════════════════════ */
  function injectStyles() {
    const css = `
      #wf-map-wrapper {
        position: relative;
        width: ${CONFIG.mapWidth};
        height: ${CONFIG.mapHeight};
        border-radius: ${CONFIG.borderRadius};
        overflow: hidden;
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
        --accent: ${CONFIG.accentColor};
        --popup-bg: ${CONFIG.popupBg};
        --popup-text: ${CONFIG.popupText};
        --radius: ${CONFIG.borderRadius};
      }
      #wf-map { width: 100%; height: 100%; }

      .wf-marker { width:36px; height:36px; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:transform .2s ease; }
      .wf-marker:hover { transform:scale(1.2); }
      .wf-marker svg { filter:drop-shadow(0 2px 6px rgba(0,0,0,.3)); }

      .mapboxgl-popup { max-width:320px !important; z-index:10; }
      .mapboxgl-popup-content { padding:0 !important; border-radius:var(--radius) !important; overflow:hidden; box-shadow:0 8px 40px rgba(0,0,0,.18) !important; background:var(--popup-bg) !important; color:var(--popup-text) !important; }
      .mapboxgl-popup-tip { display:none; }
      .mapboxgl-popup-close-button { font-size:18px; right:12px; top:10px; color:var(--popup-text); opacity:.6; z-index:2; background:none; border:none; cursor:pointer; padding:0; line-height:1; }
      .mapboxgl-popup-close-button:hover { opacity:1; }

      .wf-popup { display:flex; flex-direction:column; }
      .wf-popup-image { width:100%; height:160px; object-fit:cover; display:block; }
      .wf-popup-body { padding:16px 18px 18px; }
      .wf-popup-title { font-size:16px; font-weight:700; margin-bottom:6px; color:var(--popup-text); line-height:1.3; }
      .wf-popup-subtitle { font-size:13px; color:var(--popup-text); opacity:.65; margin-bottom:10px; line-height:1.4; }
      .wf-popup-description { font-size:13px; line-height:1.6; color:var(--popup-text); opacity:.85; margin-bottom:12px; }
      .wf-popup-description p { margin-bottom:6px; }
      .wf-popup-link { display:inline-flex; align-items:center; gap:6px; font-size:13px; font-weight:600; color:var(--accent); text-decoration:none; margin-top:4px; transition:opacity .15s; }
      .wf-popup-link:hover { opacity:.75; }

      #wf-map-loading { position:absolute; inset:0; background:#f5f5f5; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; z-index:5; }
      .wf-spinner { width:36px; height:36px; border:3px solid #ddd; border-top-color:var(--accent); border-radius:50%; animation:wf-spin .8s linear infinite; }
      @keyframes wf-spin { to { transform:rotate(360deg); } }
      .wf-loading-text { font-size:14px; color:#888; }

      #wf-map-error { position:absolute; inset:0; background:#fff0ee; display:none; flex-direction:column; align-items:center; justify-content:center; gap:10px; z-index:5; padding:24px; text-align:center; }
      .wf-error-icon { font-size:32px; }
      .wf-error-title { font-size:15px; font-weight:700; color:#c0392b; }
      .wf-error-msg { font-size:13px; color:#666; max-width:280px; }
    `;
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
  }

  /* ════════════════════════════════════════════════
     BYGG DOM-STRUKTUR
  ════════════════════════════════════════════════ */
  function buildDOM() {
    const mount = document.getElementById(CONFIG.mountId);
    if (!mount) {
      console.error(`WF Map: Hittade inte #${CONFIG.mountId}`);
      return false;
    }
    mount.innerHTML = `
      <div id="wf-map-wrapper">
        <div id="wf-map"></div>
        <div id="wf-map-loading">
          <div class="wf-spinner"></div>
          <span class="wf-loading-text">Laddar karta…</span>
        </div>
        <div id="wf-map-error">
          <span class="wf-error-icon">⚠️</span>
          <p class="wf-error-title">Kunde inte ladda kartan</p>
          <p class="wf-error-msg" id="wf-error-detail">Kontrollera API-nycklar och nätverksanslutning.</p>
        </div>
      </div>`;
    return true;
  }

  /* ════════════════════════════════════════════════
     HJÄLPFUNKTIONER
  ════════════════════════════════════════════════ */
  function showError(msg) {
    document.getElementById('wf-map-loading').style.display = 'none';
    const el = document.getElementById('wf-map-error');
    el.style.display = 'flex';
    document.getElementById('wf-error-detail').textContent = msg;
  }

  function hideLoading() {
    document.getElementById('wf-map-loading').style.display = 'none';
  }

  function markerSVG(color) {
    return `<svg width="36" height="44" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 0C8.059 0 0 8.059 0 18C0 31.5 18 44 18 44C18 44 36 31.5 36 18C36 8.059 27.941 0 18 0Z" fill="${color}"/>
      <circle cx="18" cy="18" r="7" fill="white" fill-opacity="0.9"/>
    </svg>`;
  }

  function popupHTML(item) {
    const fd   = item.fieldData || {};
    const name = fd['name'] || 'Okänd destination';
    const sub  = fd['kort-beskrivning'] || '';
    const desc = fd['beskrivning'] || '';
    const img  = fd['bild']?.url || null;
    const link = fd['lank'] || null;

    let html = '<div class="wf-popup">';
    if (img) html += `<img class="wf-popup-image" src="${img}" alt="${name}" loading="lazy">`;
    html += '<div class="wf-popup-body">';
    html += `<div class="wf-popup-title">${name}</div>`;
    if (sub)  html += `<div class="wf-popup-subtitle">${sub}</div>`;
    if (desc) html += `<div class="wf-popup-description">${desc}</div>`;
    if (link) html += `<a class="wf-popup-link" href="${link}" target="_blank" rel="noopener">Läs mer <span>→</span></a>`;
    html += '</div></div>';
    return html;
  }

  /* ════════════════════════════════════════════════
     WEBFLOW CMS API
  ════════════════════════════════════════════════ */
  async function getCollectionId() {
    const res = await fetch(
      `https://api.webflow.com/v2/sites/${CONFIG.webflowSiteId}/collections`,
      { headers: { 'Authorization': `Bearer ${CONFIG.webflowApiToken}` } }
    );
    if (!res.ok) throw new Error(`Kollektioner: HTTP ${res.status}`);
    const data = await res.json();
    const col = (data.collections || []).find(
      c => c.slug === CONFIG.collectionSlug || c.displayName === 'Destinationer'
    );
    if (!col) throw new Error(`Kollektion "${CONFIG.collectionSlug}" hittades inte.`);
    return col.id;
  }

  async function fetchAllItems(collectionId) {
    let items = [], offset = 0;
    while (true) {
      const res = await fetch(
        `https://api.webflow.com/v2/collections/${collectionId}/items?limit=100&offset=${offset}`,
        { headers: { 'Authorization': `Bearer ${CONFIG.webflowApiToken}` } }
      );
      if (!res.ok) throw new Error(`Items: HTTP ${res.status}`);
      const data = await res.json();
      const batch = data.items || [];
      items = items.concat(batch);
      if (batch.length < 100) break;
      offset += 100;
    }
    return items;
  }

  /* ════════════════════════════════════════════════
     LADDA MAPBOX DYNAMISKT
  ════════════════════════════════════════════════ */
  function loadMapbox() {
    return new Promise((resolve, reject) => {
      if (window.mapboxgl) { resolve(); return; }

      const link = document.createElement('link');
      link.rel  = 'stylesheet';
      link.href = 'https://api.mapbox.com/mapbox-gl-js/v3.2.0/mapbox-gl.css';
      document.head.appendChild(link);

      const script = document.createElement('script');
      script.src = 'https://api.mapbox.com/mapbox-gl-js/v3.2.0/mapbox-gl.js';
      script.onload  = resolve;
      script.onerror = () => reject(new Error('Kunde inte ladda Mapbox GL JS.'));
      document.head.appendChild(script);
    });
  }

  /* ════════════════════════════════════════════════
     INITIERA KARTAN
  ════════════════════════════════════════════════ */
  async function initMap() {
    try {
      await loadMapbox();
    } catch (e) {
      showError(e.message);
      return;
    }

    if (!CONFIG.mapboxToken || CONFIG.mapboxToken === 'DIN_MAPBOX_TOKEN') {
      showError('Mapbox-token saknas. Fyll i CONFIG.mapboxToken i map.js.');
      return;
    }

    mapboxgl.accessToken = CONFIG.mapboxToken;

    const map = new mapboxgl.Map({
      container: 'wf-map',
      style:     CONFIG.mapStyle,
      center:    [CONFIG.defaultLng, CONFIG.defaultLat],
      zoom:      CONFIG.defaultZoom,
    });

    map.addControl(new mapboxgl.NavigationControl(), 'top-right');

    map.on('load', async () => {
      try {
        const collectionId = await getCollectionId();
        const items        = await fetchAllItems(collectionId);
        hideLoading();

        if (!items.length) {
          console.warn('WF Map: Inga destinationer i CMS.');
          return;
        }

        let activePopup = null;
        const bounds = new mapboxgl.LngLatBounds();
        let hasCoords = false;

        items.forEach(item => {
          const fd  = item.fieldData || {};
          const lat = parseFloat(fd['latitud']);
          const lng = parseFloat(fd['longitud']);
          if (isNaN(lat) || isNaN(lng)) return;

          const color = fd['markorfarg'] || CONFIG.markerDefaultColor;
          const el    = document.createElement('div');
          el.className = 'wf-marker';
          el.innerHTML = markerSVG(color);

          new mapboxgl.Marker({ element: el })
            .setLngLat([lng, lat])
            .addTo(map);

          el.addEventListener('click', e => {
            e.stopPropagation();
            if (activePopup) activePopup.remove();
            activePopup = new mapboxgl.Popup({ closeButton: true, closeOnClick: false, offset: [0, -10] })
              .setLngLat([lng, lat])
              .setHTML(popupHTML(item))
              .addTo(map);
          });

          bounds.extend([lng, lat]);
          hasCoords = true;
        });

        map.on('click', () => { if (activePopup) { activePopup.remove(); activePopup = null; } });

        if (hasCoords && items.length > 1) {
          map.fitBounds(bounds, { padding: 80, duration: 1000, maxZoom: 12 });
        }

      } catch (err) {
        console.error('WF Map:', err);
        showError(err.message);
      }
    });

    map.on('error', () => showError('Mapbox kunde inte ladda. Kontrollera att mapboxToken är korrekt.'));
  }

  /* ════════════════════════════════════════════════
     START
  ════════════════════════════════════════════════ */
  injectStyles();
  if (buildDOM()) initMap();

})();
