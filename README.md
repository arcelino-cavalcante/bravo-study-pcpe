# BRAVO STUDY · PCPE Agente 2026

Biblioteca pública de estudos para o cargo de Agente da Polícia Civil de Pernambuco. Escreva no Obsidian e publique com Quartz 5.2.0, GitHub Pages e Giscus.

- [Biblioteca pública](https://arcelino-cavalcante.github.io/bravo-study-pcpe/)
- [Edital de abertura consolidado](https://cdn.cebraspe.org.br/concursos/PC_PE_26/arquivos/519CF9F3EE34C628187EC74117A647546F1BAC48B20D818048E5D3DC90DF3515.html)

## Escrever no Obsidian

Abra a pasta `cofre-pcpe` como um cofre. Dentro de `Estudos`, escolha uma disciplina e crie sua nota usando o modelo **Resumo de estudo**. As notas em `Estudos` ficam disponíveis no site após a sincronização. O GitHub Pages atualiza o site a cada envio para `main`. No Obsidian Git, o comando **Git: Commit-and-sync** envia as alterações imediatamente.

A pasta `Estudos` fica visível também no repositório público, com o histórico de alterações. Guarde rascunhos particulares e anexos pessoais em `Privado`, que fica fora do Git e do build.

## Prévia local

Use Node.js 24 e npm 10.9.2 ou superior.

```sh
npm ci
npm run preview:pcpe
```

Abra [a prévia local](http://localhost:8080). Para gerar o site em `public/`, execute `npm run build:pcpe`.

## Comentários

Cada página com comentários habilitados usa uma discussão do repositório na categoria **Announcements**. Os leitores entram com o GitHub para comentar. A associação usa o caminho da página, por isso mantenha o endereço das notas publicadas ao revisá-las.
