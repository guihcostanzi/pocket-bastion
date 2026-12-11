# Pocket Bastion: Idle Dungeon & Gold
**Documento de Game Design (GDD) — Conceito Comercial para Google Play Store**

---

## 1. High Concept & Posicionamento de Mercado

**Pitch de 1 frase:**
> *Construa e evolua seu bastião 8-bit gerador de ouro, invoque armas lendárias que transformam o combate do seu herói personalizado e saqueie dungeons cada vez mais fundas em sessões verticais de uma mão.*

### Por que esse jogo tem potencial real para explodir na Play Store?
Nos últimos anos, os títulos híbridos que unem **Idle Tycoon + Weapon Gacha + Auto-RPG Vertical** (como *Legend of Slime*, *Gold & Goblins* e *Pixel Heroes*) dominaram os rankings de RPG/Simulação por três motivos comprovados em métricas de aquisição (UA) e retenção:

1. **CPI (Custo por Instalação) Baixo com Estética 8-Bit Vibrante:** Vídeos curtos de 15 segundos mostrando um herói pequeno explodindo hordas com uma arma recém-invocada + números dourados subindo sem parar convertem muito bem no TikTok, YouTube Shorts e Meta Ads.
2. **Sessão Vertical de 1 Mão (Thumb-Friendly):** Tudo é jogável no metrô ou na fila com o polegar. O combate pode ser automático com botão de ativação manual de *Skill* para quem quer otimizar chefes.
3. **Dual-Sink Economy (Tensão Positiva):** O jogador nunca fica sem o que fazer. Se travou na dungeon, o ouro da base resolve (melhorando o herói ou invocando armas). Se a base atingiu o teto do tier, a dungeon resolve (dropando os materiais de raridade certa para desbloquear o próximo estágio da estrutura).

---

## 2. Core Loop Viciante (O Triângulo de Retenção)

```
       [ 1. BASE TYCOON ]
     Produz Ouro (Idle + Sinergias)
        /                    \
       v                      v
[ 2A. UPGRADE DA BASE ]   [ 2B. HERÓI & SUMMON ]
Sobe Nível das Estruturas  Fortalece Atributos (ATK/HP/CRIT)
                           + Invoca Armas (Muda Habilidades!)
        \                    /
         v                  v
       [ 3. EXPLORAÇÃO DE DUNGEON ]
     Níveis 1 a 5+ com Drop Rates distintos
                  |
                  v
     [ 4. DROPS POR RARIDADE (ITENS) ]
   Comum -> Raro -> Épico -> Lendário -> Mítico
                  |
                  +---> Desbloqueia Evolução (Breakthrough) das Estruturas da Base!
```

### Ciclo de Micro-Sessão (30–90 segundos)
1. Jogador abre o app -> Coleta **Ouro Offline** acumulado pela Taverna e Mina.
2. Decide a prioridade do momento:
   - *Investimento econômico:* Upar a Mina ou Forja para multiplicar o Ouro/seg.
   - *Investimento de poder:* Subir atributos do herói ou rodar **Summon x10 de Armas**.
3. Entra em um andar da Dungeon (4 ondas rápidas + 1 Chefe de sala com Baú físico).
4. Coleta itens dropados e usa na Base para romper o limite de nível ("Breakthrough") da estrutura, mudando seu visual 8-bit na tela.

---

## 3. A Base Tycoon: Estruturas Produtoras de Ouro & Sinergias

Para evitar que a base seja apenas botões de "+1 ouro/s", cada estrutura tem uma **mecânica própria de produção**, evolução visual em 8-bit a cada 25 níveis (*Tier Breakthrough*) e **sinergia espacial**.

| Estrutura | Mecânica de Produção | Custo de Nível (1–24) | Custo de Breakthrough (Nível 25, 50, 75...) | Sinergia / Bônus Especial |
| :--- | :--- | :--- | :--- | :--- |
| **1. Mina de Cristais Dourados** | Vagonetas levam cristais da caverna até o cofre em tempo real. Tocar na vagoneta ativa *Overclock* (+50% velocidade por 15s). | **Ouro** | **Pedra Rúnica + Minério Bruto** (Comum/Raro) | Recebe +25% de eficiência se a **Forja Rúnica** estiver no mesmo tier ou acima. |
| **2. Forja Rúnica** | Funde o minério da Mina em barras douradas de alto valor (gera lotes grandes de ouro a cada ciclo de 6s). | **Ouro** | **Carvão Abissal + Núcleo Ígneo** (Raro/Épico) | Recicla armas repetidas em **Pó de Encantamento** e buffa o ATK do herói (+2% por tier). |
| **3. Taverna do Bastião** | Aventureiros NPCs em 8-bit entram, bebem e pagam moedas de ouro por segundo. | **Ouro** | **Hidromel Anão + Relíquia Antiga** (Épico/Lendário) | Aumenta o teto de **Ouro Offline** (base 4h -> até 12h) e o bônus de ouro ao derrotar Bosses. |
| **4. Altar de Alquimia** | Transmuta itens sobressalentes e exibe troféus raros da dungeon que emitem aura dourada passiva. | **Ouro** | **Essência Mítica + Fragmento Astral** (Lendário/Mítico) | Permite fundir **5 itens de uma raridade -> 1 item da raridade acima** (proteção contra azar no RNG). |

### Regra de Ouro da Economia (Ouro vs. Itens)
- **Ouro** compra incrementos contínuos (nível +1 da estrutura, nível +1 de Força/Vida/Crítico do Herói, giros no Summon básico).
- **Itens de Dungeon** são o *combustível de evolução*: sem dropar os materiais específicos nos andares da dungeon, a estrutura bate no teto do Tier (ex: Nível 25) e não evolui visualmente para o Tier seguinte. Isso obriga o jogador a alternar entre otimizar a economia e aventurar-se nas dungeons!

---

## 4. Sistema de Summon de Armas (Gacha + Transformação de Gameplay)

O grande diferencial de retenção em comparação a *tycoons* comuns é que **a arma invocada redefine como o herói luta** — mudando sprite na mão, alcance, cadência de ataque básico e a **Skill Ativa**.

### Progressão do Portal de Summon (Níveis 1 a 10)
Inspirado nos melhores sistemas de retenção da Play Store: **cada Summon dá XP para o próprio Portal de Summon**.
- **Portal Nv. 1:** 85% Comum, 14% Raro, 1% Épico.
- **Portal Nv. 5:** 40% Comum, 35% Raro, 18% Épico, 6.5% Lendário, 0.5% Mítico.
- **Portal Nv. 10:** Chances expressivas de Lendário/Mítico + **Pity Garantido** a cada 50 invocações sem Épico+.

### Os 5 Arquétipos de Armas (Mudança Real de Habilidade)

| Arquétipo de Arma | Ataque Básico | Habilidade Ativa (Skill) | Melhor Uso na Dungeon |
| :--- | :--- | :--- | :--- |
| **1. Espada Solar** *(Equilibrado)* | Corte em arco frontal com alcance médio (atinge até 2 inimigos). | **Lâmina Radiante:** Dispara uma onda dourada que atravessa a fila inteira e gera **Escudo de 20% HP**. | Andares balanceados e Chefes com dano constante. |
| **2. Adagas Sombrias** *(Crítico/Veloz)* | Golpes ultrarrápidos duplos com +15% Taxa Crítica nativa. | **Corte Fantasma:** Teleporta atrás do alvo mais forte causando **3 golpes críticos** e *Sangramento* (dano por segundo). | Derreter Bosses antes do enrage / Speedrun de farm. |
| **3. Cajado Astral** *(Área/Mágico)* | Dispara orbes teleguiados à distância (mantém o herói seguro atrás). | **Tempestade Arcana:** Invoca raios 8-bit em 5 alvos simultâneos com dano em área massivo. | Salas com enxames grandes (Slimes, Morcegos, Esqueletos). |
| **4. Martelo Titânico** *(Controle/Pesado)* | Golpe lento com alto multiplicador e pequeno recuo (knockback). | **Terremoto Sísmico:** Esmaga o chão, causando dano pesado em área + **Atordoamento (Stun) de 2s** que interrompe skills de Boss. | Dungeons de nível alto onde inimigos batem muito forte. |
| **5. Arco das Valquírias** *(DPS Contínuo)* | Flechas rápidas de longo alcance com chance de perfurar. | **Chuva de Flechas:** Dispara 12 flechas pixeladas em cone que ricocheteiam nas paredes da dungeon. | Farm automático AFK de ondas médias. |

*Qualidade de Vida (QoL):* Botão **"Auto-Merge"** funde automaticamente armas idênticas repetidas (ex: 3 Espadas Solares Comuns -> +1 Estrela ou upgrade de nível da arma), mantendo o efeito passivo de coleção (+1% ATK global por arma descoberta!).

---

## 5. Exploração de Dungeons, Níveis e Tabela de Drop Rates

Cada nível da dungeon funciona como um circuito de **4 ondas rápidas + 1 Boss Final (30–45s total)**. O jogador escolhe livremente em qual nível quer farmar (risco vs. recompensa) conforme o material que a base precisa no momento.

### Tabela de Níveis e Drop Rates por Raridade

| Nível / Bioma | Poder Rec. | Drops Principais (Materiais de Base) | Comum | Raro | Épico | Lendário | Mítico |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **Nv. 1 — Catacumbas de Musgo** | 100 | Pedra Rúnica, Minério Bruto, Madeira Antiga | **60.0%** | **28.0%** | **9.0%** | **2.8%** | **0.2%** |
| **Nv. 2 — Minas Subterrâneas** | 450 | Minério Dourado, Carvão Abissal, Cristal Bruto | **45.0%** | **33.0%** | **16.0%** | **5.2%** | **0.8%** |
| **Nv. 3 — Cripta Gelada** | 1.800 | Núcleo Gélido, Hidromel Anão, Prata Antiga | **30.0%** | **36.0%** | **24.0%** | **8.5%** | **1.5%** |
| **Nv. 4 — Forja Vulcânica** | 7.500 | Núcleo Ígneo, Obsidiana Viva, Relíquia Antiga | **18.0%** | **34.0%** | **31.0%** | **14.0%** | **3.0%** |
| **Nv. 5 — Abismo Astral** | 28.000 | Fragmento Astral, Essência Mítica, Coroa Caída | **10.0%** | **30.0%** | **35.0%** | **20.0%** | **5.0%** |

### Mecânicas Extras de Dungeon para Engajamento
- **Baú Físico com Explosão de Loot:** Ao derrotar o Boss, um baú 8-bit cai no centro, treme e explode em partículas coloridas conforme a raridade máxima sorteada (luz branca, azul, roxa, dourada ou arco-íris/ciano mítico).
- **Sistema de Sorte Garantida (Pity de Bioma):** A cada 10 limpezas no mesmo andar, o próximo Baú de Boss garante no mínimo 1 item da segunda maior raridade daquele andar.
- **Modo "Varredura Rápida" (Sweep):** Depois de vencer um nível sem morrer nenhuma vez (3 estrelas), o jogador desbloqueia ingressos de limpeza instantânea para farm rápido na hora do almoço.

---

## 6. Personalização Modular do Herói 8-Bit (Homem/Mulher + Traços)

Conforme solicitado, o foco de customização é **enxuto, direto e expressivo**:
- **Gênero:** Homem (ombros largos, armadura/túnica reta) ou Mulher (silhueta mais esguia, ombreira leve e detalhe de túnica ajustada).
- **Cabelo:** 4+ estilos desbloqueados desde o início + cores variadas (Castanho, Loiro, Ruivo, Preto, Prata, Azul Arcano).
- **Cor de Pele:** 5 tons equilibrados com sombra automática de 1 tom mais escuro.
- **Cor dos Olhos:** 5 cores vibrantes que se destacam no rosto 16x16 (Azul, Verde, Castanho, Rubi, Dourado) — com animação de **piscar automático**.

### Arquitetura Técnica Recomendada (Zero Retrabalho de Sprites)
Em vez de desenhar centenas de combinações manualmente para cada animação (Idle, Correr, Atacar):
1. Separe o personagem em **4 camadas independentes** (sprites de `16x16` ou `24x24`):
   - **Camada 0 (Arma Traseira / Capa opcional):** Atrás do corpo quando necessário.
   - **Camada 1 (Corpo Base Homem / Mulher):** Desenhado com cores-índice neutras para pele (`SKIN_BASE`, `SKIN_SHADOW`), que são trocadas via *Shader de Paleta* ou tabela de lookup em tempo real.
   - **Camada 2 (Olhos):** Apenas 2 pixels por olho (ou 1x2 no estilo 8-bit) recoloridos dinamicamente e substituídos pelo frame fechado no intervalo de piscada.
   - **Camada 3 (Cabelo):** Usa 2 índices (`HAIR_BASE`, `HAIR_HIGHLIGHT`) permitindo combinar qualquer estilo com qualquer cor na hora.
   - **Camada 4 (Arma Equipada):** Ancorada no pixel da mão (`handPivotX`, `handPivotY`) de cada frame da animação!

*Resultado:* Com apenas **2 bases de corpo + 4 cabelos**, você entrega **centenas de combinações visuais únicas** ocupando menos de 50 KB de memória.

---

## 7. Estratégia para Explodir na Google Play Store

### A. Monetização Justa (Alta Conversão sem Espantar Jogador F2P)
Nunca use anúncios forçados (*interstitials* aleatórios entre telas quebram a retenção na Play Store hoje em dia). Use **100% Opt-in Rewarded Video** + IAPs de alto valor percebido:
1. **Velocidade 2x por 20 minutos** (Assistir 1 anúncio -> Acelera Mina, Forja e Combate juntos).
2. **Dobrar Ouro Offline / Baú de Boss Mítico** (Gatilho emocional forte quando cai item raro).
3. **1 Summon Diário Grátis + Recarga de Energia de Varredura**.
4. **Pacote "Fundador Sem Anúncios" (US\$ 4,99):** Remove todos os vídeos mantendo todas as recompensas com 1 clique. É o produto #1 mais vendido nesse gênero.
5. **Passe do Bastião (Mensal):** Cosméticos de cabelo exclusivos (sem pay-to-win pesado) + slot extra na Forja.

### B. "Juice" 8-Bit & Experiência Sensorial
O que separa um jogo indie amador de um hit de milhões de downloads é o **game feel**:
- **Hit-stop de 2 frames** + flash branco no inimigo quando acerta golpe crítico.
- **Screen shake sutil (1–2px)** quando a skill do Martelo ou Explosão de Baú acerta.
- **Chiptune Dinâmico + SFX Satisfatórios:** Som metálico agudo (`plink!`) quando moedas da base caem no cofre, som grave de bigorna na Forja e acorde triunfal 8-bit ao tirar item Lendário/Mítico no Summon.

### C. ASO (App Store Optimization) & Viralização Orgânica
- **Palavras-chave principais no título/descrição:** `Idle`, `Dungeon`, `Tycoon`, `8-Bit`, `Pixel RPG`, `Summon Weapons`, `Offline`.
- **Ícone do App:** Fundo escuro contrastante com o rosto do herói 8-bit (cabelo vibrante + olhos brilhantes) segurando uma espada flamejante gigante ao lado de uma pilha reluzente de moedas de ouro.
- **Recurso Viral Integrado:** Botão "Compartilhar Card do Herói" após dropar um item Mítico ou completar uma Evolução da Base — gera uma imagem pronta para Instagram/TikTok/Discord com o herói customizado pelo jogador, arma equipada e seu poder total.

---

## 8. Roadmap Sugerido de MVP (4 Semanas)

- **Semana 1 — Motor Visual & Herói Modular:** Implementar renderização pixel-perfect (`nearest-neighbor`), criador de personagem (M/F, pele, cabelo, olhos) e as 5 armas com seus ataques.
- **Semana 2 — Loop Base Tycoon:** Mina + Forja gerando ouro em tempo real, cálculo de Ouro Offline pelo relógio do sistema e evolução visual por Tiers.
- **Semana 3 — Dungeons & Drop System:** 5 andares, ondas automáticas, Chefes com Baú físico, tabela de drop rates e inventário de materiais.
- **Semana 4 — Summon, Juice & Soft Launch:** Portal de Summon com nível/pity, áudio chiptune, integração Google Play Games (Cloud Save + Conquistas) e teste A/B de ícone/vídeos na Play Store (Open Testing).
