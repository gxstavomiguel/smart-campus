import mqtt from "mqtt";
import pg from "pg";

// -------------------------
// POSTGRES CONFIG
// -------------------------
const DB_CONFIG = {
  user: process.env.DB_USER || "smart",
  host: process.env.DB_HOST || "postgres-smartcampus",
  password: process.env.DB_PASSWORD || "smart",
  database: process.env.DB_NAME || "smartcampus",
  port: Number(process.env.DB_PORT) || 5432,
};

const pool = new pg.Pool(DB_CONFIG);

// -------------------------
// MQTT CONFIG
// -------------------------
const MQTT_HOST = process.env.MQTT_HOST || "mqtt-broker";
const MQTT_PORT = process.env.MQTT_PORT || 1883;
const MQTT_TOPIC = "smartcampus/sensores";

const client = mqtt.connect(`mqtt://${MQTT_HOST}:${MQTT_PORT}`);

client.on("connect", () => {
  console.log(`🔌 Conectado ao MQTT Broker em mqtt://${MQTT_HOST}:${MQTT_PORT}`);

  client.subscribe(MQTT_TOPIC, (err) => {
    if (err) return console.error("❌ Erro ao se inscrever:", err);
    console.log("📡 Inscrito no tópico:", MQTT_TOPIC);
  });
});

client.on("error", (err) => {
  console.error("🔥 Erro no MQTT:", err.message || err);
});

// -------------------------
// RECEBENDO MENSAGENS
// -------------------------
client.on("message", async (topic, messageBuffer) => {
  try {
    const message = JSON.parse(messageBuffer.toString());
    console.log("📥 Recebido do ESP32:", message);

    const query = `
      INSERT INTO sensor_logs
      (ratio, qualidade, amonia, fumaca, outros_gases, temperatura, umidade)
      VALUES ($1, $2, $3, $4, $5, $6, $7);
    `;

    const values = [
      message.ratio ?? null,
      message.qualidade ?? null,
      message.amonia ?? null,
      message.fumaca ?? null,
      message.outros_gases ?? null,
      message.temperatura ?? null,
      message.umidade ?? null,
    ];

    await pool.query(query, values);

    console.log("💾 Dados inseridos no PostgreSQL!");
  } catch (error) {
    console.error("❌ Erro ao processar mensagem:", error);
  }
});
