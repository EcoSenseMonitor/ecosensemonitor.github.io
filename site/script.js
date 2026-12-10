(() => {
  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());

  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('main-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      toggle.setAttribute('aria-label', expanded ? 'Abrir menu' : 'Fechar menu');
      nav.classList.toggle('is-open', !expanded);
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Abrir menu');
        nav.classList.remove('is-open');
      });
    });
  }

  const status = document.getElementById('metrics-status');
  const endpoint = String(window.ECOSENSE_PUBLIC_STATUS_URL || '').trim();
  const formatNumber = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? number.toLocaleString('pt-BR') : '—';
  };

  const setStatus = (message, state) => {
    if (!status) return;
    status.textContent = message;
    status.dataset.state = state || 'neutral';
  };

  const loadPublicMetrics = async () => {
    if (!endpoint) {
      setStatus('Indicadores públicos não configurados. Os dados da plataforma continuam disponíveis após autenticação.', 'neutral');
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch(endpoint, {
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Resposta HTTP ' + response.status);

      const data = await response.json();
      const stations = document.getElementById('metric-stations');
      const online = document.getElementById('metric-online');
      const readings = document.getElementById('metric-readings');
      const updated = document.getElementById('metric-updated');

      if (stations) stations.textContent = formatNumber(data.stations_total);
      if (online) online.textContent = formatNumber(data.stations_online);
      if (readings) readings.textContent = formatNumber(data.readings_total);
      if (updated) {
        updated.textContent = data.updated_at
          ? new Date(data.updated_at).toLocaleString('pt-BR', {
              timeZone: 'America/Fortaleza',
              day: '2-digit',
              month: '2-digit',
              hour: '2-digit',
              minute: '2-digit'
            })
          : '—';
      }

      setStatus('Indicadores recebidos da API pública. A atualização depende da disponibilidade do serviço de dados.', 'success');
    } catch (error) {
      setStatus('Não foi possível consultar a API pública agora. Os indicadores permanecem sem valores até uma resposta válida.', 'error');
    } finally {
      window.clearTimeout(timeout);
    }
  };

  loadPublicMetrics();
})();