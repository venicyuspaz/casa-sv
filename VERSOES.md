# Versões da Casa SV

[Comparar as plantas do térreo](https://venicyuspaz.github.io/casa-sv/#versoes)

Uma nova versão registra uma mudança importante de área, distribuição, função dos ambientes ou circulação. Por exemplo, transformar um quarto em escritório, ampliar a cozinha ou mudar o acesso à escada. Móveis, materiais, iluminação, câmeras, edição do filme e ajustes do site continuam na versão vigente.

| Etapa | Mudança | Alcance |
| --- | --- | --- |
| G | Leitura integrada ao estar e espaço para visitas | Estudo do térreo |
| G2 | Quarto e banheiro menores, brinquedoteca com sofá-cama | Estudo do térreo |
| G3 | Lavanderia ampliada com depósito no lugar da segunda mesa | Sobrado com os dois pavimentos, plantas e passeio |

As vistas da comparação vêm dos estudos de distribuição. O modo **Com visitas** mostra o mesmo ambiente preparado para dormir. As plantas completas e o passeio são da versão atual.

## Registrar a próxima mudança de planta

1. Descrever o que mudou em relação à versão anterior e o motivo. A próxima etapa depois da G3 será a G4.
2. Acrescentar as vistas em `versoes/`, preservando as anteriores. Usar o mesmo enquadramento da área comparada e a proporção 5:4. Para G4, os nomes são `g4.webp` e `g4-visitas.webp`. Se a mudança for em outra área, incluir a comparação correspondente.
3. Adicionar a etapa ao fim de `stages` em `versoes.js`. A última etapa define a versão atual. Conferir se as plantas, o PDF, o vídeo, a galeria e as decisões identificam a versão a que pertencem.
4. Validar a comparação no computador e no celular. Conferir os acessos e a circulação no modelo. Guardar o arquivo editável em separado.
5. Marcar o commit de referência com uma tag anotada, como `planta-g4`. Manter as tags anteriores no commit original. Os ajustes de detalhe seguem como commits normais.

## Recuperar a referência

A tag [planta-g3](https://github.com/venicyuspaz/casa-sv/tree/planta-g3) preserva o site, o passeio e as plantas no início do registro. Para obter uma cópia local independente, use `git archive --format=zip --output=Casa-SV-G3.zip planta-g3`. G e G2 são estudos anteriores ao site e aparecem nas vistas comparativas.
