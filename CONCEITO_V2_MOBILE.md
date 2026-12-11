# Pocket Bastion — Conceito V2 (Mobile Vertical + Direção de Arte "HD Pixel")

Complementa o `GDD_PLAY_STORE.md`. O protótipo visual está em `mobile/index.html`.

---

## 1. O que muda no conceito

### O bastião é escavado *em cima* da dungeon
Em vez de uma base plana, o bastião é um **corte vertical na terra**: a torre fica na superfície e cada estrutura é uma sala escavada mais fundo. No fundo da base está o **Portão da Dungeon**: a dungeon é literalmente a continuação da base.

- Encaixa perfeitamente no celular em pé: o jogador rola a base para baixo com o polegar.
- **Expandir a base = escavar.** Salas bloqueadas aparecem como entulho ("Escavar · 25K"). Cada escavação revela uma sala nova e aproxima a base do portão.
- Um **elevador** na lateral liga as salas: vagonetas de minério sobem da Mina para a Forja e para o cofre. É o "relógio vivo" do idle.

### Ordem das salas (de cima para baixo)
| Sala | Função | Luz dominante |
| :--- | :--- | :--- |
| Torre (superfície) | Cofre de ouro, entrada | Lua fria + tochas |
| Taverna | Ouro/seg, teto do ouro offline, recruta mercenários | Âmbar de lareira |
| Forja Rúnica | Ouro em lotes, reciclar armas, +ATK | Laranja de fornalha |
| **Santuário de Invocação** | **Summon de Armas e Mercenários** (dentro da base) | Violeta/ciano do portal |
| Mina de Cristais | Minério + **Cristais** (moeda de summon) | Ciano dos cristais |
| Alquimia (bloqueada) | Fusão 5→1, transmutação | Verde |
| Portão da Dungeon | Escolha do andar | Verde amaldiçoado |

### Invocação dentro da base
O Santuário é uma sala física: tocar no portal abre a invocação. Duas bandeiras:
- **Armas** (gacha do GDD, muda a habilidade do herói).
- **Mercenários** (novo): companheiros com classe própria (Arqueira, Médico da Peste, Mercenário de Escudo…). O herói entra na dungeon com **1 ou 2 companheiros**. Isso aproveita o estilo de elenco das referências e dá um segundo eixo de coleção sem mudar o core loop.
- O nível do Santuário sobe com as invocações (portal Nv. 1–10 do GDD) e o visual do portal muda a cada tier.

### Mercado Negro itinerante
"Eventualmente" no sentido de *de vez em quando*: o mercador **aparece por algumas horas** (após derrotar chefes ou a cada ~8h) e some.
- Moeda própria: **Moedas Sombrias**, que caem só na dungeon. Não compram poder direto com dinheiro real (mantém o jogo justo).
- O que vende: materiais de *breakthrough* raros, chaves de cripta (andar bônus), pergaminhos de invocação e **armas amaldiçoadas** (muito fortes, com um defeito: ex. +60% ATK, −20% HP).
- **Barganhar**: aposta opcional. 35% de chance de −40% no preço; se falhar, o preço sobe 20% e o mercador "fica ofendido".
- O timer de saída cria urgência sem anúncio forçado.

---

## 2. Direção de arte: "HD Pixel" (o que normalmente chamam de 32-bit)

"32-bit" em pixel art costuma significar a riqueza da era PS1/GBA/SNES tardio: **sprites maiores, paletas maiores e luz**. A proposta:

| Item | 8-bit atual | Proposta HD Pixel |
| :--- | :--- | :--- |
| Personagem | 16×16 | **~20–32 px de altura**, contorno escuro colorido (não preto puro) |
| Tile | 16×16 plano | 16×16 com bisel, rachaduras, musgo e variações por tile |
| Paleta | ~16 cores | **48–64 cores** em rampas de 5–7 tons por material |
| Luz | assada no sprite | **luz dinâmica colorida em tempo real**, em faixas com *dithering* Bayer |
| Profundidade | chapado | sombras de contato, oclusão nos cantos, partículas e névoa |

**Regra de ouro:** os pixels são grandes e honestos (nada de rotação suave ou escala quebrada); o que é "moderno" é a **luz, a partícula e a câmera**. É o caminho entre 2D e 3D que você descreveu.

### Uma perspectiva por tela
1. **Base: corte em diorama (perspectiva de 1 ponto).** Cada sala é uma caixa aberta: parede do fundo, chão em trapézio com fuga, paredes laterais em perspectiva. Parece uma casa de bonecas dentro da terra.
2. **Dungeon: 3/4 de cima (oblíqua).** Parede do fundo alta com arcos e velas, chão em tiles, escuridão total fora da luz da tocha do herói. Combate automático com o herói subindo a tela.
3. **Mercado Negro: close frontal.** Um balcão visto de frente com o mercador grande (~50 px), prateleiras, fumaça e luz verde. É a "cena de diálogo" do jogo.

Trocar de perspectiva por tela deixa cada lugar memorável e evita o cansaço de uma única câmera.

### Paleta por material (rampas)
- Pedra fria: `#12141c → #9aa5ad`
- Madeira: `#1e120c → #c98c4f`
- Ouro: `#4a2a08 → #fffbe0`
- Fogo: `#5a1606 → #fffbe0`
- Magia: `#1a0a2e → #f6ecff`
- Cristal: `#06222e → #e8ffff`
- Musgo/maldição: `#1d2a1c → #6b8239`

### Raridade (consistente em toda a UI)
Comum cinza · Raro azul · Épico roxo · Lendário dourado · Mítico ciano. A cor da raridade é sempre também uma **diferença de brilho**, não só de matiz.

---

## 3. Layout mobile (uma mão)

- **Topo:** recursos (Ouro com /s, Cristais, Moedas Sombrias). Nada interativo crítico no topo.
- **Meio:** a cena ocupa a tela inteira, atrás da UI.
- **Rodapé:** navegação com 4 abas (Bastião, Dungeon, Herói, Mercado). Na dungeon, as habilidades ficam na zona do polegar, botões ≥ 56 px.
- O Mercado mostra um selo com o tempo restante na própria aba.

---

## 4. Próximos passos sugeridos
1. Validar as 3 telas do protótipo e escolher a paleta final.
2. Encomendar a um pixel artist: herói modular 24×32 (4 direções), 3 inimigos por bioma, 1 tileset por bioma.
3. Implementar a luz dinâmica no motor final (Godot 4 com `CanvasModulate` + `PointLight2D` faz exatamente esse efeito com custo baixo no celular).
