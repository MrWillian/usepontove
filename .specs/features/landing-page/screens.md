# Landing page screens

**Verifier**: independent sub-agent (author != verifier)
**Round**: 1

Pictures: taken by the verifier. `npm run start` (existing build, HEAD 57cbe2f) on port 3111, Google Chrome (`/usr/bin/google-chrome`, driven with Playwright) at viewport 1280×800 and 390×844, scale 1x, full-page screenshot, no resize afterwards. Pixel sizes are 1280×2847 and 390×4043, the same as the captures. A pixel diff of each picture against its capture found 0 differing pixels (and no horizontal overflow: scrollWidth 1280 and 390). The inventories below were still written from the capture and checked region by region. No differences from the source apply ("None").

| Screen | Compared with | Verdict | Finding |
| --- | --- | --- | --- |
| `captures/landing-desktop-1280.running.png` | `captures/landing-desktop-1280.png` | matches | 0 rows differ |
| `captures/landing-mobile-390.running.png` | `captures/landing-mobile-390.png` | matches | 0 rows differ |

### `captures/landing-desktop-1280.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| header: logo `PONTO VÊ` with small `ATELIÊ` under it, left; bottom border line | same | |
| header nav on the right: `Sobre`, `Como funciona`, `Contato` as text links in one row | same | |
| hero: two columns, text left, photo block right, vertically centred | same | |
| hero eyebrow `ATELIÊ DE CROCHÊ · BAHIA` | same | |
| hero title `Peças artesanais feitas` / `100% à mão`, the second part in italic, lighter colour | same | |
| hero paragraph `Crochê feito com calma e cuidado, ponto a ponto. Peças prontas e sob medida, com envio para todo o Brasil.` | same | |
| hero button `Fale no WhatsApp`: dark filled pill with WhatsApp icon on the left | same | |
| hero button `Ver no Instagram`: outlined pill, no icon, beside the first button | same | |
| hero photo placeholder: tall Linho block, rounded corners, label `FOTO DE DESTAQUE DE UMA PEÇA` centred on two lines | same | |
| Sobre section: Linho background band; about placeholder left, text right | same | |
| about photo placeholder: Creme block, rounded corners, label `FOTO DA ARTESÃ OU DO ATELIÊ` centred on two lines | same | |
| Sobre eyebrow `SOBRE O ATELIÊ` | same | |
| Sobre title `Cada peça carrega um pouco de quem faz` on two lines | same | |
| Sobre paragraph 1 `O Ponto Vê nasceu do amor pelo crochê e pelo trabalho feito à mão. Cada peça é pensada e produzida no ateliê, com fios selecionados e atenção a cada detalhe.` | same | |
| Sobre paragraph 2 `Aqui você encontra peças prontas para levar e também pode encomendar algo feito especialmente para você, nas cores e medidas que preferir.` | same | |
| Como funciona header, centred: eyebrow `COMO FUNCIONA`, title `Do novelo até a sua casa`, subtitle `Atendimento personalizado do primeiro contato até a entrega.` | same | |
| three cards in one row, outlined, rounded, on Creme | same | |
| card 1: round Linho icon (bag), title `Peças prontas`, text `Confira o que está disponível no Instagram e garanta a sua pelo WhatsApp.` | same | |
| card 2: round Linho icon (yarn ball), title `Sob medida`, text `Escolha cores, tamanhos e modelos. A gente conversa e cria a peça junto com você.` | same | |
| card 3: round Linho icon (box), title `Envio para todo o Brasil`, text `Peças embaladas com carinho e enviadas da Bahia para qualquer lugar do país.` | same | |
| Contato section: dark Café band; two columns, text left, contact list right | same | |
| Contato eyebrow `CONTATO` | same | |
| Contato title `Vamos conversar sobre a sua peça?` on two lines, light colour | same | |
| Contato paragraph `Tire dúvidas, faça sua encomenda ou peça um orçamento. O atendimento é feito pelo WhatsApp.` | same | |
| Contato button `Chamar no WhatsApp`: Creme filled pill, dark text, no icon | same | |
| contact row WhatsApp: chat icon, label `WHATSAPP`, value `(77) 99800-8300`, top and bottom separator lines | same | |
| contact row Instagram: camera icon, label `INSTAGRAM`, value `@usepontove`, separator line below | same | |
| contact row location: pin icon, label `LOCALIZAÇÃO`, value `Bahia · envio para todo o Brasil`, separator line below | same | |
| footer on Creme: left `© 2026 Ponto Vê Ateliê de Crochê`, right `Feito à mão, com carinho.` | same | |
| page order: header, hero, Sobre, Como funciona, Contato, footer, nothing else | same | |

### `captures/landing-mobile-390.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| header: logo `PONTO VÊ` with `ATELIÊ` under it, left; bottom border line | same | |
| header nav links `Sobre`, `Como funciona`, `Contato` hidden | same | |
| hero stacked in one column: text first, photo block below | same | |
| hero eyebrow `ATELIÊ DE CROCHÊ · BAHIA` | same | |
| hero title `Peças artesanais feitas` / `100% à mão`, second part italic and lighter | same | |
| hero paragraph `Crochê feito com calma e cuidado, ponto a ponto. Peças prontas e sob medida, com envio para todo o Brasil.` | same | |
| hero buttons stacked, each full width: `Fale no WhatsApp` (dark filled pill, WhatsApp icon) above `Ver no Instagram` (outlined pill) | same | |
| hero photo placeholder: Linho block, rounded corners, full width, label `FOTO DE DESTAQUE DE UMA PEÇA` centred on two lines | same | |
| Sobre section: Linho band, columns stacked: about placeholder first, text below | same | |
| about photo placeholder: Creme block, full width, label `FOTO DA ARTESÃ OU DO ATELIÊ` on two lines | same | |
| Sobre eyebrow `SOBRE O ATELIÊ`, title `Cada peça carrega um pouco de quem faz` (two lines), two paragraphs with the same text as desktop | same | |
| Como funciona header, centred: `COMO FUNCIONA`, `Do novelo até a sua casa`, subtitle on two lines | same | |
| three cards stacked in one column, full width, in order `Peças prontas`, `Sob medida`, `Envio para todo o Brasil`, each with its icon, title and text | same | |
| Contato section: Café band, columns stacked: text first, contact list below | same | |
| Contato eyebrow `CONTATO`, title `Vamos conversar sobre a sua peça?`, paragraph, button `Chamar no WhatsApp` (Creme pill, content width, not full width) | same | |
| contact rows WhatsApp `(77) 99800-8300`, Instagram `@usepontove`, location `Bahia · envio para todo o Brasil`, each with icon, label, value and separator lines | same | |
| footer on Creme: `© 2026 Ponto Vê Ateliê de Crochê` and `Feito à mão, com carinho.` stacked on two lines, left aligned | same | |
| no horizontal overflow, nothing cut off at 390px | same | |
