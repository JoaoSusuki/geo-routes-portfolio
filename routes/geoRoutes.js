const express = require("express");
const axios = require("axios");
const router = express.Router();


const OSRM_BASE_URL = process.env.OSRM_BASE_URL || "https://router.project-osrm.org";
const NOMINATIM_URL = process.env.NOMINATIM_URL || "https://nominatim.openstreetmap.org";


// Função para converter endereço em coordenadas
async function getCoordinates(address) {
  console.log("Buscando endereço:", address);
  const url = `${NOMINATIM_URL}/search?format=json&q=${encodeURIComponent(address)}`;
  console.log("URL:", url);
  const { data } = await axios.get(url);
  console.log("Resultado:", data);
  if (!data.length) throw new Error(`Endereço não encontrado: ${address}`);
  return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
}

// Rota POST para calcular a rota
router.post("/rota", async (req, res) => {
  try {
    let { origem, destino, modo } = req.body;
    modo = modo || "driving";

    if (typeof origem === "string") origem = await getCoordinates(origem);
    if (typeof destino === "string") destino = await getCoordinates(destino);

    const url = `${OSRM_BASE_URL}/route/v1/${modo}/${origem.lon},${origem.lat};${destino.lon},${destino.lat}?overview=full&geometries=geojson&steps=true`;
    const { data } = await axios.get(url);

    if (!data.routes || !data.routes.length) {
      return res.status(400).json({ erro: "Não foi possível calcular a rota" });
    }

    const rota = data.routes[0];
    res.json({
      origem,
      destino,
      distancia_km: (rota.distance / 1000).toFixed(2),
      duracao_min: (rota.duration / 60).toFixed(0),
      passos: rota.legs[0].steps.map(s => ({
        direcao: s.name,
        distancia_m: s.distance.toFixed(0),
        duracao_s: s.duration.toFixed(0)
      })),
      geojson: rota.geometry
    });

  } catch (erro) {
    console.error("Erro na API /rota:", erro.message);
    res.status(500).json({ erro: erro.message });
  }
});

module.exports = router;
