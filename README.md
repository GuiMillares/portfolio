# portfolio

Meu portfólio de infraestrutura, redes e segurança, com uma página para cada lab. HTML, CSS e JavaScript puros, com animações em [GSAP](https://gsap.com) e sem etapa de build.

No ar em https://guimillares.github.io/portfolio/ (GitHub Pages, publicado a cada push na `main`).

## O que tem

| Caminho | O que é |
| --- | --- |
| `index.html` | A home: a reconstituição do `auth.log` no topo, os labs, sobre mim, a experiência e o contato |
| `labs/<nome>/index.html` | A página de cada lab |
| `assets/css/site.css` | O estilo de todas as páginas |
| `assets/js/site.js` | Menu, entrada do topo, fotos que sobem da moldura e números que contam |
| `assets/js/home.js` | O log que roda no topo da home e a linha do tempo da experiência |
| `assets/js/lab.js` | O diagrama de arquitetura passo a passo e o gráfico de ritmo das páginas de lab |
| `assets/img/labs/<nome>/` | Os prints de cada lab, em WebP, e a imagem de compartilhamento (`share.jpg`, 1200x630) |
| `sitemap.xml`, `robots.txt` | Para o Google achar as páginas |

As animações respeitam o "reduzir movimento" do sistema. Sem JavaScript, ou se o GSAP não carregar, todo o conteúdo aparece parado.

## Como abrir

Precisa de um servidor local, porque as páginas usam caminhos relativos:

```bash
python -m http.server 4190
```

E abrir http://localhost:4190.

## Como adicionar um lab

1. Copie a pasta `labs/soc-vps-crowdsec` para `labs/<nome-do-lab>` e troque os textos. As seções são independentes: apague as que não fizerem sentido.
2. Ponha os prints em `assets/img/labs/<nome-do-lab>/`, em WebP com até 1600 px de largura, e confira se nenhum mostra IP completo, domínio ou senha.
3. Na home, em `#labs`, copie o bloco `<article class="lab-card lab-card--wide">` (ou o `<a class="lab-card">` do primeiro lab) e aponte para a página nova. Um lab que ainda não tem página fica como `article`, sem link.
4. Acrescente o endereço em `sitemap.xml`.

O diagrama de arquitetura funciona em qualquer lab: cada nó é um `<g data-node="id">`, cada ligação um `<path data-edge="id">`, e cada passo do texto diz o que acende com `data-nodes`, `data-edges` e, se houver bloqueio, `data-block`.

## Dados

Os números e prints vêm do repositório [lab-soc-crowdsec](https://github.com/GuiMillares/lab-soc-crowdsec). Os IPs aparecem sempre com o último número escondido.
