# pocket-bastion

Jogo mobile em pixel art: restaure um bastião em ruínas, escave salas que geram ouro e desça por uma dungeon de 100 andares com herói, armas, aliados, trajes e armadilhas.

## Rodar localmente

O jogo é HTML + JavaScript puro, sem build. Sirva a pasta `mobile`:

```
python -m http.server 5173 --directory mobile
```

Depois abra http://localhost:5173 (de preferência no modo celular do navegador).

## Estrutura

- `mobile/index.html` — interface e estilos
- `mobile/js/` — motor, sprites, bastião, dungeon, loja, mercado e lógica do jogo
- `GDD_PLAY_STORE.md`, `CONCEITO_V2_MOBILE.md` — documentos de design
- `concepts/` — artes de conceito
- `8bit_sprite_studio.html` — ferramenta de sprites
