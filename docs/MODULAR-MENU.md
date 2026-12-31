# Cardápio modular — primeira etapa

- Grupos independentes de escolhas, adicionais, retirada de ingredientes e montagem de combos.
- Modelos editáveis para lanches, açaí/sorvete, combos, pizzas e marmitas. Preços de exemplo são zero: configure antes de publicar. Copiar grupos cria uma cópia independente.
- Regras: soma, maior acréscimo, média dos acréscimos e retirada gratuita. O preço base é somado a cada grupo. Repetição é opt-in. Validação compartilhada em centavos e no servidor.
- GPS opcional e link de mapa no painel. Até cinco endereços podem ser guardados localmente mediante opção explícita, com exclusão individual; GPS, CPF e telefone não são persistidos localmente. Carrinho local restaura IDs, quantidades e escolhas válidas, sem observações livres. Não substitui endereço nem calcula frete. A taxa continua validada no servidor.
- Migração aditiva; validar generate, migrate deploy, typecheck, lint, testes unitários e navegador antes de produção.
- Pendências: grupos vinculados, combos com baixa de estoque de componentes, peso, condições entre grupos, CEP e mapa interativo, múltiplas cidades, agenda, pagamento online, impressão, CRM, fidelidade, PWA, upsell e cupons avançados.
