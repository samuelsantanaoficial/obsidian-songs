# Plugin songs para Obsidian

Um plugin para Obsidian que permite escrever e visualizar cifras musicais com formatação profissional diretamente em suas notas usando a sintaxe simplificada do pacote songs para LaTeX.

## Exemplo:
````markdown
```songs
\beginsong{Título}[by={author}]

\beginverse
Le\[Dm7]tra \[G7]do \[Cmaj7]verso
\endverse

\beginchorus
\[Cm7]Le\[F7]tra do re\[B&7M]frão
\endchorus
```
````
## Instalação
1. **Crie a estrutura de pastas:**
   ```
   [Sua Vault]/.obsidian/plugins/songs/
   ```
2. **Baixe os arquivos necessários:**
   - [`manifest.json`](https://github.com/samuelsantanaoficial/obsidian-songs/raw/main/manifest.json?download=1)
   - [`main.js`](https://github.com/samuelsantanaoficial/obsidian-songs/raw/main/main.js?download=1)
   - [`styles.css`](https://github.com/samuelsantanaoficial/obsidian-songs/raw/main/styles.css?download=1)
3. **Estrutura final da pasta:**
   ```
   .obsidian/plugins/songs/
   ├── manifest.json
   ├── main.js
   └── styles.css
   ```

## Ativação do Plugin
1. Abra o Obsidian
2. Vá em **Configurações** → **Plugins da comunidade**
3. Procure por "songs" na lista de plugins
4. Clique em **Ativar**

## Comandos Suportados
- [x] `\beginsong{Título}[by={Autor}]` -Título e Autor
- [x] `\beginverse` / `\endverse` - Bloco de verso
- [x] `\beginchorus` / `\endchorus` - Bloco de refrão
- [x] `\[A]` - Insere um acorde acima do texto
- [x] `\nolyrics` - Linha apenas com acordes *(ideal para introduções e solos)*
- [x] Use `&` para representar bemol (♭) nos acordes

## Personalização
O plugin usa variáveis CSS do Obsidian para se integrar perfeitamente com seu tema. Você pode personalizar as cores editando as variáveis no CSS

## Licença
Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para detalhes.
