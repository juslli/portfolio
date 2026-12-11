# Sistema Solo Leveling — Junio

Sistema gamificado estilo Solo Leveling, feito para a rotina real do Junio.

## O que ele faz

- **Jogador:** Junio Dias Gianelli — nível, XP e rank (E → D → C → B → A → S), com atributos Força, Resistência, Disciplina e Foco.
- **Missão diária:** muda conforme o dia da semana — treino (Toji na segunda, Vegeta/Baki na quarta, Saitama na sexta, Garou extra no sábado), acordar às 7h, trabalho 12:00–20:40 com presença, dormir até 00:30 sem feed. Completar tudo dá XP extra.
- **Missão secundária (surpresa):** o Sistema chama do nada — tipo "20 flexões AGORA" — com tempo limite e recompensa em XP. Dá para invocar uma pelo botão ou esperar ela aparecer.
- **Testes de evolução (semanas 4, 8 e 12):** registra barra completa, flexões, tempo pendurado e prancha, com gráfico comparando os testes.
- **Shizuku:** ao completar uma missão, a Shizuku Murasaki aparece na janela do Sistema dizendo "Parabéns, fechou?" com a recompensa de XP.
- **Notificações:** o botão "🔔 Ativar notificações" pede permissão ao navegador. Quando surge uma missão surpresa, o Sistema avisa com uma notificação ("⚠ SISTEMA — Missão extra"), mesmo que ele esteja em outra aba. Além do botão "Invocar missão surpresa", o Sistema também chama sozinho de tempos em tempos (a cada 45–90 min, com chance) enquanto a página estiver aberta.

## Notificações no celular (Chrome Android)

1. Abra o Sistema no Chrome e toque em **"🔔 Ativar notificações"**.
2. Toque em **Permitir** quando o navegador perguntar.
3. Pronto — quando surgir uma missão extra, chega a notificação mesmo em outra aba.

Se negar sem querer: Chrome → ⋮ → Configurações do site → Notificações → Permitir. Depois recarregue a página.

**Limitação honesta:** a notificação do navegador só chega enquanto o site estiver aberto em alguma aba. Sem servidor de push, não dá para avisar com o site totalmente fechado — por isso, deixe uma aba do Sistema aberta no celular.
- **Plano de 12 semanas:** referência do treino em casa (segunda Toji, quarta Vegeta/Baki, sexta Saitama, sábado Garou) e a Oração de Sansão.

## Como usar

Abra o `index.html` no navegador (ou acesse pelo site do portfólio). Os dados ficam salvos no navegador (localStorage) — começa zerado: nível 1, 0 XP, sem testes registrados.

## Arquivos

- `index.html` — página do Sistema
- `style.css` — visual dark azul do Sistema
- `script.js` — XP, níveis, ranks, missões diárias e surpresa, testes e gráfico
- `README.md` — este arquivo

## Ao vivo

https://portfolio-ten-steel-88.vercel.app/sistema-solo-leveling/
