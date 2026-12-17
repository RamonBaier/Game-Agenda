# Agenda Quest — Documentação do Projeto

Protótipo de uma agenda pessoal gamificada: cada tarefa é uma **quest**; concluir quests dá **XP**, que faz o perfil subir de **nível** e liberar **medalhas**.

## 1. Visão geral

| Item | Descrição |
|---|---|
| Objetivo | Validar a ideia de uma agenda gamificada antes de virar app/MVP |
| Público | Uso pessoal / testes iniciais |
| Tecnologias | HTML, CSS e TypeScript puro (sem frameworks) |
| Armazenamento | `localStorage` do navegador (banco simples de protótipo) |
| Plataformas | Navegador no PC e no celular (layout responsivo) |

## 2. Requisitos funcionais

| ID | Requisito |
|---|---|
| RF01 | O usuário cria conta com usuário, senha, nome e idade (sem e-mail) |
| RF02 | O usuário entra e sai com usuário e senha |
| RF03 | Criar quest com título, data, hora, dificuldade e descrição |
| RF04 | Editar e deletar quests pendentes |
| RF05 | Listar quests em ordem de data e hora (da mais próxima à mais distante) |
| RF06 | Clicar na quest mostra descrição, XP e o botão **Concluído** |
| RF07 | Quests concluídas vão para a aba **Concluídas** da página de quests |
| RF08 | Concluir quest soma XP ao perfil; o nível sobe automaticamente |
| RF09 | Página principal: resumo do perfil, medalhas e as 3 primeiras missões do dia, com linha "• • •" se houver mais |
| RF10 | Página de perfil: nome, idade, nível, barra de XP (atual / total do nível) e troca de foto |
| RF11 | Medalhas: **Trio do dia** e **Semana perfeita** |
| RF12 | Quest recorrente: opção de repetir a quest por 7 dias |

## 3. Requisitos não funcionais

- **RNF01** Sem frameworks; código simples e legível.
- **RNF02** Responsivo (celular e PC).
- **RNF03** Regras do jogo separadas da interface, para adicionar funções sem reescrever o resto.
- **RNF04** Senha guardada como hash SHA-256 (nunca em texto puro).
- **RNF05** Rodar com poucos comandos (ver README).

## 4. Regras de negócio

**XP por dificuldade**

| Dificuldade | XP |
|---|---|
| Fácil | 15 |
| Médio | 40 |
| Difícil | 90 |

**Nível.** O XP para sair do nível *N* é `round(100 × N^1.2)`. É crescente, mas suave: o nível 2 vem com cerca de 3 quests médias, e os níveis seguintes pedem um pouco mais a cada passo. Os valores (100 e 1.2) ficam em `src/config/game.ts`.

| Nível | XP para avançar | XP total acumulado |
|---|---|---|
| 1 → 2 | 100 | 100 |
| 2 → 3 | 230 | 330 |
| 3 → 4 | 374 | 704 |
| 4 → 5 | 528 | 1232 |
| 5 → 6 | 690 | 1922 |
| 6 → 7 | 859 | 2781 |
| 7 → 8 | 1033 | 3814 |
| 8 → 9 | 1213 | 5027 |
| 9 → 10 | 1397 | 6424 |
| 10 → 11 | 1585 | 8009 |

**Medalhas**

| Medalha | Condição |
|---|---|
| 🔥 Trio do dia | Concluir 3 quests no mesmo dia |
| 🏋️ Semana perfeita | Concluir as 7 quests de uma série recorrente, cada uma até o dia marcado (sem falhar) |

**Outras regras**
- Quest recorrente = 7 quests (uma por dia) ligadas pelo mesmo `seriesId`. Se uma for deletada ou concluída com atraso, a medalha daquela série não é mais possível.
- Quests com data anterior a hoje e não concluídas aparecem com a etiqueta **Atrasada** (não há perda de XP).
- XP já ganho não é perdido ao deletar quests.

## 5. Mapa de páginas

| Página | Arquivo | Conteúdo |
|---|---|---|
| Login / Criar conta | `login.html` | Formulário minimalista |
| Principal | `index.html` | Resumo do perfil, medalhas, 3 missões do dia |
| Quests | `quests.html` | Abas Pendentes / Concluídas, criar, editar, deletar, concluir |
| Perfil | `profile.html` | Nome, idade, nível, barra de XP, trocar foto |

Top bar (todas as páginas, exceto login): **Principal**, **Quests**, botão **Sair** e foto de perfil (leva ao perfil).

## 6. Modelo de dados

**User**: `id, username, passwordHash, name, age, avatar?, xp, badges[], createdAt`

**Quest**: `id, userId, title, date, time, difficulty, description, status, completedOn?, xpEarned?, seriesId?, seriesTotal?`

O nível **não** é guardado: é calculado a partir do `xp` total.

## 7. Arquitetura

```
src/
├── models/types.ts        # tipos (User, Quest...)
├── config/game.ts         # números do jogo (XP, fórmula de nível)
├── storage/               # "banco de dados": database.ts (localStorage) + repository.ts (CRUD)
├── services/              # regras de negócio (sem HTML)
│   ├── authService.ts     # cadastro, login, sessão
│   ├── questService.ts    # criar, editar, deletar, concluir
│   ├── levelService.ts    # fórmula de nível
│   ├── xpService.ts       # cálculo de XP + lista de regras de bônus
│   ├── badges.ts          # lista de medalhas
│   └── dateUtils.ts
├── ui/                    # dom.ts (criar elementos) e components.ts (topbar, barra de XP...)
└── pages/                 # um arquivo por página (login, dashboard, quests, profile)
```

Camadas: **pages → services → storage**. Uma página nunca acessa o `localStorage` direto.

## 8. Como adicionar novas funções

- **Bônus de XP** (ex.: acordar cedo dobra o XP): adicione um objeto em `xpRules` em `services/xpService.ts`. O exemplo está comentado no arquivo.
- **Nova medalha**: crie um objeto com `id, name, description, icon, isEarned(quests)` em `services/badges.ts` e coloque na lista `BADGES`. A tela já exibe e concede automaticamente.
- **Ajustar dificuldade do jogo**: altere os valores em `config/game.ts`.
- **Trocar o banco**: reescreva apenas `storage/` (por exemplo, para chamar uma API).

## 9. Limitações do protótipo

- Os dados ficam só no navegador/computador onde foram criados.
- Não há recuperação de senha nem e-mail.
- Segurança de login é apenas demonstrativa.

## 10. Próximos passos (ideias)

1. Bônus de XP por horário (acordar cedo + cumprir tarefa antes de certo horário).
2. Mais medalhas e níveis com títulos.
3. Backend e banco de dados reais.
4. Versão app (MVP) para testes com outras pessoas.
