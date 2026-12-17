# ⚔️ Agenda Quest

Protótipo de agenda pessoal gamificada, feito com **HTML, CSS e TypeScript** (sem frameworks).
Crie quests, conclua para ganhar XP, suba de nível e conquiste medalhas.

> Documentação completa (requisitos, regras e arquitetura): [`docs/documentacao.md`](docs/documentacao.md)

---

## ▶️ Como rodar

O projeto já vem **compilado** (pasta `public/js`), então não precisa instalar nada para só ver funcionando.
Escolha **uma** das opções:

### Opção 1 — VS Code com Live Server (mais fácil)

1. Abra a pasta do projeto no **VS Code** (`Arquivo > Abrir Pasta`).
2. Instale a extensão **Live Server** (Ritwick Dey) na aba de extensões.
3. Clique com o botão direito em `public/login.html` e escolha **Open with Live Server**.
4. O navegador abre sozinho. Pronto!

### Opção 2 — Node.js (padrão)

Precisa do [Node.js](https://nodejs.org) (versão 18 ou mais nova).

```bash
npm install
npm start
```

Depois abra **http://localhost:3000** no navegador.

> ⚠️ Não abra o `login.html` com duplo clique: o navegador bloqueia módulos JavaScript em arquivos locais. Use uma das opções acima.

---

## 🎮 Como usar

1. Em **Criar uma conta**, informe usuário, senha, nome e idade.
2. Em **Quests**, clique em **+ Nova quest** (título, data, hora, dificuldade e descrição).
3. Clique em uma quest para ver os detalhes e use **Concluído** para ganhar XP.
4. Veja seu nível, a barra de XP e as medalhas na página **Principal**.
5. Troque a foto na página de **Perfil** (clique na foto no topo).

| Dificuldade | XP |
|---|---|
| Fácil | 15 |
| Médio | 40 |
| Difícil | 90 |

**Medalhas**
- 🔥 **Trio do dia**: conclua 3 quests no mesmo dia.
- 🏋️ **Semana perfeita**: ao criar uma quest, marque *Repetir todos os dias por 7 dias* e conclua as 7 até o dia de cada uma.


Estrutura:

public/   → páginas HTML, CSS e o JavaScript compilado 
src/      → código TypeScript (regras em services/, telas em pages/)
docs/     → documentação do projeto
server.js → servidor local simples (opção 2)
Regras do jogo (XP e fórmula de nível): `src/config/game.ts`.
