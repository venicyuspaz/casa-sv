# Versões da Casa SV

O [site da Casa SV](https://venicyuspaz.github.io/casa-sv/) abre a versão mais recente, identificada por **Latest** no seletor do cabeçalho. A G3 é a primeira versão do sobrado completo. Os estudos de térreo anteriores ficam fora do seletor.

Uma mudança importante na área, no uso de um cômodo, na distribuição ou na circulação abre uma nova versão. Ajustes de mobiliário, materiais, iluminação, câmera, vídeo e interface continuam na versão vigente.

## Como publicar a próxima versão

1. Antes de editar a planta, arquivar a versão atual do site em `versoes/g3/`, incluindo passeio, galeria, plantas, decisões e downloads. Usar o estado atual da G3 com o seletor. Deixar as versões anteriores intactas.
2. Na página arquivada, apontar o script compartilhado para `../../versoes.js` e ajustar os endereços públicos da página e da imagem de capa para a pasta da G3. Os demais arquivos são relativos à própria página.
3. Atualizar o projeto na raiz. Acrescentar o novo identificador ao final de `versions` em `versoes.js`. Por exemplo, com `["G3", "G4"]`, a raiz abre a G4 e o seletor oferece a G3 em `versoes/g3/`. Só a última recebe **Latest**.
4. Testar a ida e a volta no mesmo ambiente do site, os links compartilhados e os arquivos de cada versão. Publicar o arquivo da versão anterior e a nova versão juntos.
5. Marcar o commit de referência com uma tag anotada, como `planta-g4`, e guardar o modelo editável em separado. Alterações pequenas seguem como commits normais.

A tag [planta-g3](https://github.com/venicyuspaz/casa-sv/tree/planta-g3) preserva o marco original da planta. O seletor entrou depois, ainda na G3.
