let map = L.map('map').setView([-23.55, -46.63], 5);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);

let rotaLayer;

async function calcularRota() {
  const origem = document.getElementById("origem").value;
  const destino = document.getElementById("destino").value;
  const modo = document.getElementById("modo").value;

  if (!origem || !destino) { alert("Informe origem e destino!"); return; }

  try {
    const response = await fetch("/api/geo/rota", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ origem, destino, modo })
    });

    const data = await response.json();
    if (data.erro) { alert(data.erro); return; }

    if (rotaLayer) map.removeLayer(rotaLayer);
    rotaLayer = L.geoJSON(data.geojson, { color: "blue" }).addTo(map);
    map.fitBounds(rotaLayer.getBounds());

    alert(`Distância: ${data.distancia_km} km\nDuração: ${data.duracao_min} min`);

  } catch (erro) {
    alert("Erro ao calcular a rota: " + erro.message);
  }
}

// Calcular rota automaticamente ao abrir a página
window.onload = () => {
  calcularRota();
};
