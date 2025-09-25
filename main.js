const { Plugin } = require("obsidian");

module.exports = class SongsPlugin extends Plugin {
	async onload() {
		this.registerMarkdownCodeBlockProcessor("songs", (source, el) => {
			// Container principal
			const container = document.createElement("div");
			container.className = "songs-container";

			// Função para parsear o cabeçalho da música
			const parseHeader = (src) => {
				const headerMatch = src.match(/\\beginsong{([^}]+)}(?:\[by={([^}]+)}\])?/);
				if (headerMatch) {
					return {
						title: headerMatch[1],
						author: headerMatch[2] || null,
						content: src.replace(headerMatch[0], '').trim()
					};
				}
				return { title: null, author: null, content: src };
			};

			// divide em seções de verso/refrão
			const parseSections = (src) => {
				const sections = [];
				const lines = src.split("\n");

				let current = null;
				let currentType = null;

				for (const line of lines) {
					if (line.trim() === "\\beginverse") {
						current = [];
						currentType = "verse";
					} else if (line.trim() === "\\endverse") {
						if (current && current.length > 0) {
							sections.push({ type: currentType, content: current.join("\n") });
						}
						current = null;
					} else if (line.trim() === "\\beginchorus") {
						current = [];
						currentType = "chorus";
					} else if (line.trim() === "\\endchorus") {
						if (current && current.length > 0) {
							sections.push({ type: currentType, content: current.join("\n") });
						}
						current = null;
					} else if (current !== null) {
						current.push(line);
					}
				}

				// se nada encontrado, trata tudo como "verse"
				if (sections.length === 0 && src.trim().length > 0) {
					sections.push({ type: "verse", content: src });
				}

				return sections;
			};

			// renderiza texto com acordes
			const renderSong = (src, target) => {
				target.innerHTML = "";
				
				// Parse header primeiro
				const headerInfo = parseHeader(src);
				const actualSource = headerInfo.content;
				
				// Adiciona cabeçalho se existir
				if (headerInfo.title) {
					const headerDiv = document.createElement("div");
					headerDiv.className = "song-header";
					
					const titleDiv = document.createElement("div");
					titleDiv.className = "song-title";
					titleDiv.textContent = headerInfo.title;
					headerDiv.appendChild(titleDiv);
					
					if (headerInfo.author) {
						const authorDiv = document.createElement("div");
						authorDiv.className = "song-author";
						authorDiv.textContent = `${headerInfo.author}`;
						headerDiv.appendChild(authorDiv);
					}
					
					target.appendChild(headerDiv);
				}

				const sections = parseSections(actualSource);

				sections.forEach(sec => {
					const sectionDiv = document.createElement("div");
					sectionDiv.className = "song-section " + sec.type;

					const lines = sec.content.split("\n");
					for (const line of lines) {
						if (line.trim() === "") continue;
						
						const lineDiv = document.createElement("div");
						lineDiv.className = "song-line-inline";

						// Verifica se é uma linha do tipo \nolyrics
						if (line.includes('\\nolyrics')) {
							lineDiv.className += ' nolyrics-line';
							const processedLine = line.replace('\\nolyrics', '').trim();

							const regex = /(\\\[.*?\])/g;
							let lastIndex = 0;
							let match;

							while ((match = regex.exec(processedLine)) !== null) {
								const chordMarkup = match[0];
								const chordText = chordMarkup.slice(2, -1);

								// texto antes do acorde
								const before = processedLine.slice(lastIndex, match.index);
								if (before.trim() !== "") {
									const textSpanBefore = document.createElement("span");
									textSpanBefore.className = "song-text";
									textSpanBefore.textContent = before;
									lineDiv.appendChild(textSpanBefore);
								}

								// apenas o acorde, sem container para texto abaixo
								const chordSpan = document.createElement("span");
								chordSpan.className = "song-chord-inline highlighted-chord";
								chordSpan.textContent = chordText.replace(/&/g, 'b');
								chordSpan.style.marginRight = "10px";
								lineDiv.appendChild(chordSpan);

								lastIndex = regex.lastIndex;
							}

							// texto final restante
							if (lastIndex < processedLine.length) {
								const remaining = processedLine.slice(lastIndex);
								if (remaining.trim() !== "") {
									const textSpan = document.createElement("span");
									textSpan.className = "song-text";
									textSpan.textContent = remaining;
									lineDiv.appendChild(textSpan);
								}
							}
						} else {
							// Processamento normal para linhas com letra
							const regex = /(\\\[.*?\])/g;
							let lastIndex = 0;
							let match;

							while ((match = regex.exec(line)) !== null) {
								const chordMarkup = match[0];
								const chordText = chordMarkup.slice(2, -1);

								// texto antes
								const before = line.slice(lastIndex, match.index);
								if (before.trim() !== "") {
									const textSpanBefore = document.createElement("span");
									textSpanBefore.className = "song-text";
									textSpanBefore.textContent = before;
									lineDiv.appendChild(textSpanBefore);
								}

								// acorde + texto
								const containerSpan = document.createElement("span");
								containerSpan.className = "song-chord-container";

								const chordSpan = document.createElement("span");
								chordSpan.className = "song-chord-above highlighted-chord";
								chordSpan.textContent = chordText.replace(/&/g, 'b');

								lastIndex = regex.lastIndex;
								let nextMatch = regex.exec(line);
								regex.lastIndex = lastIndex;
								const after = nextMatch ? line.slice(lastIndex, nextMatch.index) : line.slice(lastIndex);

								const textSpan = document.createElement("span");
								textSpan.className = "song-text-below";
								textSpan.textContent = after;

								containerSpan.appendChild(chordSpan);
								containerSpan.appendChild(textSpan);
								lineDiv.appendChild(containerSpan);

								// ajuste de largura
								requestAnimationFrame(() => {
									const chordWidth = chordSpan.offsetWidth;
									const textWidth = textSpan.offsetWidth;
									if (textWidth < chordWidth) {
										textSpan.style.display = "inline-block";
										textSpan.style.minWidth = (chordWidth + 10) + "px";
									}
								});

								lastIndex = nextMatch ? nextMatch.index : line.length;
							}

							// texto final sem acorde
							if (lastIndex < line.length) {
								const remaining = line.slice(lastIndex);
								if (remaining.trim() !== "") {
									const textSpan = document.createElement("span");
									textSpan.className = "song-text";
									textSpan.textContent = remaining;
									lineDiv.appendChild(textSpan);
								}
							}
						}

						sectionDiv.appendChild(lineDiv);
					}

					target.appendChild(sectionDiv);
				});
			};

			// render direto
			renderSong(source, container);
			el.appendChild(container);
		});
	}
};