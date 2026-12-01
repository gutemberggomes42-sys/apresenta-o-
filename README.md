# Axiagro | Painel executivo de outubro de 2026

Abra index.html em um navegador moderno. O painel tem destaques executivos calculados a partir dos dados, modo de apresentação em tela cheia, hierarquia visual otimizada e gráficos de produção e densidade por frente, colhedoras e trações por frente, transporte por frota de caminhões e tempos operacionais agrupados por frente e equipamento.

Os subtotais de colhedoras e trações são exibidos separadamente. Nas horas de motor, a atribuição foi feita pelo filtro interno: as exportações com nomes Frente 4001.xlsx e Frente 4003.xlsx contêm os filtros dessas frentes invertidos. Os valores de horas somam células preenchidas nas planilhas e podem não cobrir todos os registros porque as exportações têm filtros e campos vazios. A coluna Esteira Ligado das planilhas é apresentada como hora elevador. Tempo de pátio não consta nas fontes. Os tempos são agregados por equipamento e frente; valores acima do limite mensal possível são destacados para conferência. A unidade do tempo de palhada não foi identificada na imagem.

## Adicionar outro mês

No menu lateral, selecione Adicionar outro mês. Cole os dados no mesmo formato enviado no WhatsApp ou anexe um arquivo Word `.docx`/texto `.txt` com esse conteúdo (densidades, produção, frotas, caminhões e palhada). Em seguida, adicione as planilhas Excel das frentes. O painel lê as colunas de tempos e trata `Esteira Ligado` como `Hora elevador`, somando por frente e equipamento. Arquivos Excel precisam ter a frente no nome, por exemplo `Frente 4001.xlsx`. O JSON permanece disponível apenas como backup avançado. O relatório é salvo no navegador, aparece no seletor mensal e pode ser exportado em JSON para cópia de segurança ou transferência.

O primeiro item do seletor é **Geral consolidado · todos os meses**. Ele soma a produção, equipamentos, caminhões e tempos operacionais de todos os meses cadastrados. A densidade por frente é calculada de forma ponderada pela produção, evitando uma média simples entre meses de volumes diferentes.

## Sincronização e manutenção

Os relatórios são sincronizados no Firestore do projeto Firebase configurado no painel. Use **Editar este mês** para corrigir um relatório individual e **Excluir este mês** para remover um mês adicional; as duas ações atualizam o banco compartilhado.

Antes de publicar, no console Firebase crie o **Cloud Firestore** e habilite o provedor **Authentication → Sign-in method → Anonymous**. Use regras que não deixem o banco público, por exemplo:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /axiagroDashboard/monthlyReports {
      allow read, write: if request.auth != null;
    }
  }
}
```

As regras devem ser publicadas no menu **Firestore Database → Rules → Publish**. A sincronização usa exatamente o documento `axiagroDashboard/monthlyReports`; se o indicador do painel mostrar `Firestore bloqueado · revise as regras`, a regra ativa ainda não está permitindo esse caminho.

Use o botão CSV para baixar um resumo executivo ou Imprimir para salvar/ imprimir a apresentação.
