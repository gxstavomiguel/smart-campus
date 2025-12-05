# Smart Campus: Monitoramento e Automação Inteligente

O projeto **Smart Campus** visa a modernização do campus da Universidade do Extremo Sul Catarinense (UNESC) através da integração de tecnologias de Internet das Coisas (IoT), automação e inteligência artificial. A iniciativa centraliza recursos, funcionalidades e informações do ambiente físico, proporcionando maior controle operacional e vigilância contínua de potenciais riscos em espaços críticos, como laboratórios ou áreas com elementos sensíveis.

## 🌟 Funcionalidades Principais

O protótipo desenvolvido validou o potencial de uma plataforma escalável, entregando as seguintes funcionalidades:

* **Monitoramento em Tempo Real:** Dashboard web para acompanhamento contínuo de variáveis ambientais, incluindo temperatura, umidade, amônia, dióxido de carbono (CO2), monóxido de carbono (CO) e qualidade geral do ar.
* **Controle de Ambientes:** Capacidade de controlar estados em ambientes isolados, integrando o frontend com o backend e a infraestrutura de dados.
* **Coleta de Dados Eficiente:** Utilização do protocolo MQTT e do broker Mosquitto para coleta e transmissão contínua e performática de dados dos sensores.
* **Automação de Processos:** Implementação de fluxos de automação na plataforma n8n para orquestração de dados, integração entre serviços e aplicação de regras de negócio.

## 🛠️ Stack Tecnológico

O projeto Smart Campus foi construído utilizando uma combinação robusta de software, hardware e protocolos de comunicação, garantindo segurança, escalabilidade e facilidade de manutenção.

### Software e Serviços

| Categoria | Tecnologia | Descrição |
| :--- | :--- | :--- |
| **Backend/API** | Node.js, JavaScript | Servidor leve e escalável para processamento de dados e comunicação com o broker MQTT e o banco de dados. |
| **Frontend/Web** | Angular, Typescript, Tailwind CSS | Interface gráfica moderna, responsiva e de fácil manutenção, incluindo o dashboard de monitoramento. |
| **Automação** | n8n | Plataforma de automação para criação de fluxos, regras de negócio e integração modular entre os componentes. |
| **Banco de Dados** | PostgreSQL, PgAdmin | Armazenamento seguro e confiável dos dados coletados, com ferramenta de gerenciamento. |
| **Desenvolvimento** | Arduino IDE (C++/INO), Visual Studio Code, Git, Postman | Ferramentas essenciais para desenvolvimento embarcado, código, controle de versão e testes de API. |

### Hardware e Eletrônica

| Componente | Função |
| :--- | :--- |
| **Microcontrolador** | ESP32 | Unidade de processamento principal para leitura e envio de dados. |
| **Sensores** | MQ-135, DHT11 | Detecção de gases (amônia, CO2, CO) e medição de temperatura e umidade. |
| **Outros** | Módulos NFC, Módulos Relé, LEDs, Protoboards, Jumpers, Resistores | Componentes auxiliares para prototipagem e funcionalidades específicas. |

### Comunicação

| Protocolo/Serviço | Função |
| :--- | :--- |
| **MQTT** | Protocolo de comunicação leve e eficiente para a transmissão de dados IoT. |
| **Mosquitto** | Broker MQTT, atuando como intermediador das mensagens entre os dispositivos (ESP32) e os serviços de backend (Node.js/n8n). |
| **Rede** | Point Acess Wifi, Internet | Conectividade para os dispositivos IoT e acesso ao sistema web. |

## ⚙️ Arquitetura de Comunicação IoT

A comunicação de dados segue um modelo **publisher/subscriber** (publicador/assinante), garantindo um fluxo de informações performático e desacoplado:

1. **Dispositivo IoT (ESP32):** Lê os dados dos sensores (MQ-135, DHT11) e publica as leituras em tópicos específicos via protocolo MQTT.
2. **Broker MQTT (Mosquitto):** Recebe as mensagens e as distribui para todos os clientes inscritos nos respectivos tópicos.
3. **Backend (Node.js/n8n):** Assina os tópicos de interesse, processa os dados recebidos e os insere no banco de dados PostgreSQL.
4. **Frontend (Angular):** Consome os dados do backend (via API Node.js) para exibição em tempo real no dashboard web.

## 🚀 Como Executar o Projeto (Placeholder)

Este projeto é composto por várias camadas (embarcado, comunicação, backend, automação e frontend). Para configurar e executar o projeto localmente, siga os passos gerais abaixo:

1. **Configuração do Hardware:** Monte o circuito com o ESP32 e os sensores (MQ-135, DHT11) em uma protoboard.
2. **Firmware:** Utilize a Arduino IDE para carregar o código C++/INO no ESP32, configurando as credenciais de rede e os tópicos MQTT.
3. **Infraestrutura:** Instale e configure o broker Mosquitto e o banco de dados PostgreSQL (com PgAdmin).
4. **Backend:** Clone o repositório do backend (Node.js), instale as dependências e configure as variáveis de ambiente para conexão com o Mosquitto e o PostgreSQL.
5. **Automação (n8n):** Importe os fluxos de automação para orquestração de dados e regras de negócio.
6. **Frontend:** Clone o repositório do frontend (Angular), instale as dependências e inicie a aplicação web.

*Detalhes específicos de instalação e configuração de cada módulo serão fornecidos nos respectivos diretórios.*

## 👥 Equipe e Contexto

Este projeto foi desenvolvido no contexto de um estágio no **Centro de Inovação Criciúma (CRIO)**, em Criciúma, Santa Catarina.

| Papel | Nome | Contexto |
| :--- | :--- | :--- |
| **Bolsistas** | Larissa de Lima Caetano, Gustavo Miguel da Silva | Desenvolvimento e prototipagem. |
| **Orientadores** | Sergio Coral, Cristiano Tomasi | Orientação técnica e acadêmica. |
| **Patrocinadores** | Paulo Priante, Gustavo Bisognin | Representantes da Global Lab. |
