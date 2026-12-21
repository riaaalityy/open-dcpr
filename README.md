# Open DCPR

A Greater Mumbai DCPR 2034 study library for your own coding assistant. Ask questions in Codex, Claude Code, Gemini CLI or OpenCode. Open the HTML reader to find previous questions and answers.

## First use

1. On GitHub choose **Code > Download ZIP**. Extract it or give the ZIP path to a file-capable agent. The agent needs permission to read files, write a local folder and run Node.js 20 or newer.
2. Open [INDEX.md](INDEX.md). Copy the **first message** into your AI tool and provide the path to your download. Choose where to put the reader.
3. Open the new workspace with your assistant. Ask a question such as "Where should I look for Table 12? Cite the PDF page." For subsequent sessions use the short message in INDEX.md.
4. Double-click **Open DCPR History.html**. Search by keyword or select a conversation. **Open JSONL** reads a compatible export temporarily. Select **Local history** to return to live updates.

There is no chat box or web server. An assistant must save each exchange for it to appear. Provider access and costs depend on your chosen model. A local model can be used if your tool supports it. Your AI provider may receive questions and source excerpts. Keep private folders off shared or synced drives if needed.

## Collection

[Topic guide and official links](library/topics.md) | [Main PDF](library/base.pdf) | [Index, PDF page 24](library/pages/024.md) | [Tables, PDF page 38](library/pages/038.md)

The 406 Markdown pages are text extractions of the main PDF. The three supplementary PDFs are selected documents only. This is a study collection, not a consolidated current edition. Verify the original document, applicable amendments and effective dates before relying on a conclusion. The sources retain their original attribution. Check redistribution rights before public release.

## Local records

The workspace contains a private history folder. conversations.jsonl is the primary record and feed.js is a generated copy for the reader. Both contain readable questions and answers. Keep both private. Never publish the installed workspace. The reader has an absolute path to the feed. You can move the HTML on the same computer while leaving the workspace in place. If local scripts are blocked, use **Open JSONL** and select conversations.jsonl.

To update a library, ask your agent to compare a new download with the installed library, preserve the previous edition and history, and update only the library after review. Avoid mixing citations across editions.
