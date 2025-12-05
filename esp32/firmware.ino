#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>
#include <DHT_U.h>

const char* ssid = "CRIO";
const char* password = "9lT62Neq99Xc";

const char* mqttServer = "192.168.18.37";
const int mqttPort = 1883;
const char* mqttTopic = "smartcampus/sensores";

WiFiClient espClient;
PubSubClient client(espClient);

const int sensorPin = 34;
const int analogResolution = 4096;
const float Vcc = 3.3;
const float RL = 10.0;
const float R0 = 14.0;

const int N = 10;
float readings[N];
int idx = 0;

#define DHTPIN 4
#define DHTTYPE DHT11
DHT dht(DHTPIN, DHTTYPE);

void reconnectMQTT() {
  while (!client.connected()) {
    Serial.print("Conectando ao MQTT...");
    if (client.connect("ESP32_SENSOR_NODE")) {
      Serial.println("Conectado!");
    } else {
      Serial.print("Falhou, rc=");
      Serial.print(client.state());
      Serial.println(" tentando novamente em 3s...");
      delay(3000);
    }
  }
}

void connectWiFi() {
  Serial.println("Conectando ao WiFi...");
  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(500);
  }
  Serial.println("\nWiFi conectado!");
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());
}

float readSmoothed() {
  readings[idx++] = analogRead(sensorPin);
  if (idx >= N) idx = 0;

  float sum = 0;
  for (int i = 0; i < N; i++) sum += readings[i];
  return sum / N;
}

String interpretQuality(float ratio) {
  if (ratio > 1.2) return "Qualidade do ar: boa";
  else if (ratio > 1.0) return "Qualidade do ar: moderada";
  else return "Qualidade do ar: ruim";
}

String interpretAmmonia(float ratio) {
  if (ratio > 1.2) return "Amônia: baixa";
  else if (ratio > 1.0) return "Amônia: média";
  else return "Amônia: alta";
}

String interpretFumaca(float ratio) {
  if (ratio > 1.3) return "Fumaça: nível seguro";
  else if (ratio > 1.0) return "Fumaça: leve presença";
  else if (ratio > 0.7) return "Fumaça: moderada (atenção)";
  else return "Fumaça: alta (alarme!)";
}

String interpretOtherGases(float ratio) {
  if (ratio > 1.2) return "Outros gases: baixos";
  else if (ratio > 1.0) return "Outros gases: moderados";
  else return "Outros gases: altos";
}

String interpretButano(float ratio) {
  if (ratio > 1.3) return "Butano: nenhum detectado";
  else if (ratio > 1.1) return "Butano: rastro leve";
  else if (ratio > 0.85) return "Butano: presença clara";
  else if (ratio > 0.6) return "Butano: concentração alta";
  else return "Butano: muito alta (risco)";
}

void setup() {
  Serial.begin(115200);
  delay(1000);

  connectWiFi();
  client.setServer(mqttServer, mqttPort);

  analogReadResolution(12);
  analogSetPinAttenuation(sensorPin, ADC_11db);

  for (int i = 0; i < N; i++) readings[i] = R0;

  dht.begin();

  Serial.println("Sistema iniciado.");
}

void loop() {

  if (!client.connected()) reconnectMQTT();
  client.loop();

  float raw = readSmoothed();
  float voltage = (raw / (analogResolution - 1)) * Vcc;
  float Rs = ((Vcc - voltage) * RL) / voltage;
  float ratio = Rs / R0;

  float humidity = dht.readHumidity();
  float temp = dht.readTemperature();

  String quality = interpretQuality(ratio);
  String ammonia = interpretAmmonia(ratio);
  String fumaca = interpretFumaca(ratio);
  String otherGases = interpretOtherGases(ratio);
  String butano = interpretButano(ratio);

  Serial.print("Rs/R0: "); Serial.print(ratio, 2);
  Serial.print(" | "); Serial.print(quality);
  Serial.print(" | "); Serial.print(ammonia);
  Serial.print(" | "); Serial.print(fumaca);
  Serial.print(" | "); Serial.print(otherGases);
  Serial.print(" | "); Serial.print(butano);
  Serial.print(" | Temp: "); Serial.print(temp);
  Serial.print("°C | Umidade: "); Serial.print(humidity);
  Serial.println("%");

  String payload = "{";
  payload += "\"ratio\":" + String(ratio, 2) + ",";
  payload += "\"qualidade\":\"" + quality + "\",";
  payload += "\"amonia\":\"" + ammonia + "\",";
  payload += "\"fumaca\":\"" + fumaca + "\",";
  payload += "\"outros_gases\":\"" + otherGases + "\",";
  payload += "\"butano\":\"" + butano + "\",";
  payload += "\"temperatura\":" + String(temp) + ",";
  payload += "\"umidade\":" + String(humidity);
  payload += "}";

  client.publish(mqttTopic, payload.c_str());

  delay(1000);
}
