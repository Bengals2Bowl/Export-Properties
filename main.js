const { Plugin, MarkdownView, Modal, Component, MarkdownRenderer, TFile } = require('obsidian');

module.exports = class ExportPropertiesPlugin extends Plugin {
    async onload() {
        // 1. Add to the Ellipsis menu (three dots)
        this.registerEvent(
            this.app.workspace.on("pane-menu", (menu, view) => {
                if (view instanceof MarkdownView) {
                    menu.addItem((item) => {
                        item
                            .setTitle("Export with Properties")
                            .setIcon("printer")
                            .setSection("export")
                            .onClick(() => this.showExportModal(view.file));
                    });
                }
            })
        );

        // 2. Add to the File Explorer right-click menu
        this.registerEvent(
            this.app.workspace.on("file-menu", (menu, file) => {
                if (file instanceof TFile && file.extension === "md") {
                    menu.addItem((item) => {
                        item
                            .setTitle("Export with Properties")
                            .setIcon("printer")
                            .setSection("export")
                            .onClick(() => this.showExportModal(file));
                    });
                }
            })
        );

        // 3. Keep it in the Editor right-click menu
        this.registerEvent(
            this.app.workspace.on("editor-menu", (menu, editor, view) => {
                menu.addItem((item) => {
                    item
                        .setTitle("Export with Properties")
                        .setIcon("printer")
                        .onClick(() => this.showExportModal(view.file));
                });
            })
        );
    }

    async showExportModal(file) {
        const cache = this.app.metadataCache.getFileCache(file);
        const frontmatter = cache ? cache.frontmatter : null;

        let contentWithProps = "";

        if (frontmatter) {
            contentWithProps += "### Properties\n";
            for (const [key, value] of Object.entries(frontmatter)) {
                if (key !== "position") {
                    contentWithProps += `**${key}**: ${value}  \n`;
                }
            }
            contentWithProps += "---\n\n";
        }

        const originalBody = await this.app.vault.read(file);
        const bodyWithoutYAML = originalBody.replace(/^---[\s\S]*?---\n/, "");
        contentWithProps += bodyWithoutYAML;

        new ExportModal(this.app, contentWithProps, file.basename).open();
    }
};

class ExportModal extends Modal {
    constructor(app, content, title) {
        super(app);
        this.content = content;
        this.title = title;
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.addClass("export-preview-modal");
        
        contentEl.createEl("h2", { text: `Export Preview: ${this.title}` });

        // 1. Create button container at the top
        const btnContainer = contentEl.createEl("div", { cls: "button-container" });
        const exportBtn = btnContainer.createEl("button", { 
            text: "Print to PDF", 
            cls: "mod-cta" 
        });

        exportBtn.onclick = () => {
            window.print();
        };

        // 2. Create preview area
        const previewArea = contentEl.createEl("div", { cls: "preview-container" });
        MarkdownRenderer.renderMarkdown(this.content, previewArea, "", new Component());
    }

    onClose() {
        this.contentEl.empty();
    }
}