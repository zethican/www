// --- THEME MANAGEMENT ---
const applyInitialTheme = () => {
    const savedTheme = localStorage.getItem('zethNoteTheme') || 'system';
    if (savedTheme === 'system') {
        document.body.removeAttribute('data-theme');
    } else {
        document.body.dataset.theme = savedTheme;
    }
};
const setTheme = (theme) => {
    localStorage.setItem('zethNoteTheme', theme);
    applyInitialTheme();
    closeCommandPalette();
};
applyInitialTheme(); // Apply theme before DOM content loads

document.addEventListener('DOMContentLoaded', () => {
    // --- STATE MANAGEMENT & INDEXING ---
    let state = { items: [], activeNoteId: null, navigationHistory: [], historyIndex: -1 };
    let searchIndex = [];
    let linkIndex = new Map();
    let currentView = 'document';
    let calendarDate = new Date();
    let currentPaletteContext = 'global';

    const saveState = () => {
        localStorage.setItem('zethNoteState_v1', JSON.stringify(state));
        buildIndices();
    };
    const loadState = () => {
        const savedState = localStorage.getItem('zethNoteState_v1');
        const loaded = savedState ? JSON.parse(savedState) : { items: [], activeNoteId: null, navigationHistory: [], historyIndex: -1 };
        state = { ...loaded, items: loaded.items || loaded.notes || [] };
        buildIndices();
    };
    const buildIndices = () => {
        const notes = state.items.filter(i => i.type === 'note');
        searchIndex = [];
        linkIndex.clear();
        const linkRegex = /\[\[(.*?)(#\^(.*?))?\]\]/g;
        notes.forEach(note => {
            const fullTextContent = note.blocks.map(block => {
                const matches = [...block.content.matchAll(linkRegex)];
                matches.forEach(match => {
                    const targetTitle = match[1];
                    const targetBlockId = match[3];
                    const targetNote = notes.find(n => n.title === targetTitle);
                    if (targetNote) {
                        const linkKey = targetBlockId ? `${targetNote.id}#${targetBlockId}` : targetNote.id;
                        if (!linkIndex.has(linkKey)) linkIndex.set(linkKey, []);
                        linkIndex.get(linkKey).push({ sourceNoteId: note.id, sourceBlockId: block.id, context: block.content });
                    }
                });
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = block.content;
                return tempDiv.textContent || tempDiv.innerText || "";
            }).join(' ').toLowerCase();
            searchIndex.push({ id: note.id, title: note.title, text: fullTextContent });
        });
    };

    // --- DOM REFERENCES ---
    const outlineListContainer = document.getElementById('outline-list-container');
    const editorView = document.getElementById('editor-view');
    const welcomeView = document.getElementById('welcome-view');
    const noteTitleInput = document.getElementById('note-title-input');
    const editorBlocksContainer = document.getElementById('editor-blocks-container');
    const commandPaletteOverlay = document.getElementById('command-palette-overlay');
    const commandInput = document.getElementById('command-input');
    const commandList = document.getElementById('command-list');
    const backlinksDrawer = document.getElementById('backlinks-drawer');
    const backlinksList = document.getElementById('backlinks-list');
    const viewSwitcher = document.getElementById('view-switcher');
    const boardView = document.getElementById('board-view');
    const calendarView = document.getElementById('calendar-view');
    const editorPanel = document.getElementById('editor-panel');

    // --- VIEW MANAGEMENT & RENDER ---
    const setActiveView = (viewName) => {
        currentView = viewName;
        document.querySelectorAll('.view-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.view === viewName));
        document.querySelectorAll('.view-container').forEach(c => c.classList.add('hidden'));
        document.getElementById(`${viewName}-view`).classList.remove('hidden');
        renderActiveView();
    };
    const renderActiveView = () => {
        switch (currentView) {
            case 'document': renderEditor(); break;
            case 'board': renderKanbanBoard(); break;
            case 'calendar': renderCalendar(); break;
        }
    };
    const renderOutline = () => {
        const buildTree = (parentId) => {
            const children = state.items.filter(item => item.parentId === parentId);
            if (children.length === 0) return '';
            const ul = document.createElement('ul');
            ul.className = parentId === 'root' ? 'root-level' : 'tree-node';
            children.sort((a,b) => (a.type === 'folder' ? -1 : 1) - (b.type === 'folder' ? -1 : 1) || a.title.localeCompare(b.title)).forEach(item => {
                const li = document.createElement('li');
                const itemDiv = document.createElement('div');
                itemDiv.className = 'tree-item';
                itemDiv.draggable = true;
                itemDiv.dataset.id = item.id;
                itemDiv.innerHTML = `<span class="tree-item-icon ${item.type === 'note' ? 'note-icon' : (item.isCollapsed ? 'folder-icon-closed' : 'folder-icon-open')}"></span><span class="tree-item-label">${item.title || 'Untitled'}</span>`;
                if (item.id === state.activeNoteId) itemDiv.classList.add('active');
                li.appendChild(itemDiv);
                if (item.type === 'folder' && !item.isCollapsed) {
                    const childHTML = buildTree(item.id);
                    if (childHTML) li.insertAdjacentHTML('beforeend', childHTML);
                }
                ul.appendChild(li);
            });
            return ul.outerHTML;
        };
        outlineListContainer.innerHTML = buildTree('root');
    };
    const renderEditor = () => {
        const note = state.items.find(n => n.id === state.activeNoteId && n.type === 'note');
        if (note) {
            welcomeView.classList.add('hidden');
            editorView.classList.remove('hidden');
            noteTitleInput.value = note.title;
            editorBlocksContainer.innerHTML = '';
            note.blocks.forEach(block => editorBlocksContainer.appendChild(createBlockElement(block)));
        } else {
            editorView.classList.add('hidden');
            welcomeView.classList.remove('hidden');
        }
    };
    const createBlockElement = (block) => {
        const wrapper = document.createElement('div');
        wrapper.dataset.blockId = block.id;
        if (block.type === 'image') {
            wrapper.className = 'image-block-container';
            wrapper.innerHTML = `<img src="${block.content}" alt="User content">`;
            return wrapper;
        }
        const blockEl = document.createElement('div');
        blockEl.className = 'editor-block';
        blockEl.contentEditable = true;
        if (block.type === 'code') {
            blockEl.innerHTML = `<pre><code spellcheck="false">${block.content}</code></pre>`;
        } else {
            blockEl.innerHTML = formatBlockContent(block.content);
        }
        blockEl.setAttribute('data-placeholder', 'Type `/` for commands...');
        const mentions = linkIndex.get(`${state.activeNoteId}#${block.id}`) || [];
        if (mentions.length > 0) {
            const trigger = document.createElement('span');
            trigger.className = 'block-backlinks-trigger';
            trigger.textContent = mentions.length;
            trigger.title = `${mentions.length} linked mention(s)`;
            blockEl.appendChild(trigger);
        }
        wrapper.appendChild(blockEl);
        return wrapper;
    };
    const renderKanbanBoard = () => {
        const columns = { 'To-Do': [], 'Done': [] };
        state.items.filter(i => i.type === 'note').forEach(note => {
            note.blocks.forEach(block => {
                const content = block.content.trim();
                const text = content.substring(2).replace(/<[^>]*>?/gm, '');
                if (content.startsWith('☐ ')) columns['To-Do'].push({ noteId: note.id, blockId: block.id, text });
                else if (content.startsWith('✅ ')) columns['Done'].push({ noteId: note.id, blockId: block.id, text });
            });
        });
        boardView.innerHTML = Object.keys(columns).map(colName => `
            <div class="kanban-column" data-column-name="${colName}">
                <div class="kanban-column-title">${colName} (${columns[colName].length})</div>
                <div class="kanban-cards">
                    ${columns[colName].map(card => `
                        <div class="kanban-card" draggable="true" data-note-id="${card.noteId}" data-block-id="${card.blockId}">
                            <p>${card.text}</p>
                            <div class="kanban-card-meta" data-note-id="${card.noteId}">${state.items.find(n => n.id === card.noteId).title}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    };
    const renderCalendar = () => {
        const calendarGrid = document.getElementById('calendar-grid');
        const calendarMonthYear = document.getElementById('calendar-month-year');
        if (!calendarGrid || !calendarMonthYear) return;
        calendarGrid.innerHTML = '';
        const year = calendarDate.getFullYear();
        const month = calendarDate.getMonth();
        calendarMonthYear.textContent = calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const notesForMonth = state.items.filter(note => {
            if (note.type !== 'note') return false;
            const dateMatch = note.title.match(/^(\d{4})-(\d{2})-(\d{2})$/);
            if (!dateMatch) return false;
            return parseInt(dateMatch[1], 10) === year && parseInt(dateMatch[2], 10) === month + 1;
        });
        for (let i = 0; i < firstDayOfMonth; i++) calendarGrid.innerHTML += `<div class="calendar-day other-month"></div>`;
        for (let day = 1; day <= daysInMonth; day++) {
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day';
            dayEl.innerHTML = `<div class="calendar-day-header">${day}</div>`;
            const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            notesForMonth.forEach(note => {
                if (note.title.startsWith(dateString)) {
                    dayEl.innerHTML += `<div class="calendar-event" data-note-id="${note.id}">${note.title}</div>`;
                }
            });
            calendarGrid.appendChild(dayEl);
        }
    };
    const formatBlockContent = (content) => {
        return content.replace(/\[\[(.*?)(#\^(.*?))?\]\]/g, (match, title, _ignore, blockId) => {
            const targetNote = state.items.find(n => n.title === title && n.type === 'note');
            if (targetNote) {
                return `<span class="wiki-link" data-note-id="${targetNote.id}" ${blockId ? `data-block-id="${blockId}"` : ''}>${match}</span>`;
            }
            return match;
        });
    };
    const renderAll = () => { renderOutline(); renderActiveView(); };
    
    // --- ACTIONS & HANDLERS ---
    const createNote = (parentId = 'root') => {
        const newNote = { id: `note_${Date.now()}`, parentId, type: 'note', title: 'Untitled Note', blocks: [{ id: `block_${Date.now()}`, type: 'p', content: '' }], createdAt: Date.now() };
        state.items.push(newNote);
        navigateToNote(newNote.id);
    };
    const createFolder = (parentId = 'root') => {
        const folderName = prompt("Enter folder name:", "New Folder");
        if (folderName) {
            const newFolder = { id: `folder_${Date.now()}`, parentId, type: 'folder', title: folderName, isCollapsed: false };
            state.items.push(newFolder);
            saveState();
            renderOutline();
        }
    };
    const navigateToNote = (noteId, isHistoryNavigation = false) => {
        if (state.activeNoteId === noteId && currentView === 'document') return;
        state.activeNoteId = noteId;
        if (!isHistoryNavigation && state.navigationHistory[state.historyIndex] !== noteId) {
            if (state.historyIndex < state.navigationHistory.length - 1) state.navigationHistory.splice(state.historyIndex + 1);
            state.navigationHistory.push(noteId);
            state.historyIndex = state.navigationHistory.length - 1;
        }
        localStorage.setItem('zethNoteState_v1', JSON.stringify(state));
        if (currentView !== 'document') setActiveView('document');
        else renderAll();
        closeCommandPalette();
    };
    const showToast = (message) => {
        let toast = document.querySelector('.toast-notification');
        if (toast) toast.remove();
        toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => { toast.remove(); }, 2000);
    };
    const handlePaste = (e) => { e.preventDefault(); const pasteData = e.clipboardData.getData('text/plain'); const lines = pasteData.trim().split('\n'); if (lines.length > 1) { const delimiter = lines[0].includes('\t') ? '\t' : ','; const numCols = lines[0].split(delimiter).length; if (numCols > 1 && lines.every(line => line.split(delimiter).length === numCols)) { let tableHTML = '<table><thead><tr>'; lines[0].split(delimiter).forEach(cell => tableHTML += `<th>${cell}</th>`); tableHTML += '</tr></thead><tbody>'; for (let i = 1; i < lines.length; i++) { tableHTML += '<tr>'; lines[i].split(delimiter).forEach(cell => tableHTML += `<td>${cell}</td>`); tableHTML += '</tr>'; } tableHTML += '</tbody></table>'; document.execCommand('insertHTML', false, tableHTML); return; } } document.execCommand('insertText', false, pasteData); };
    const insertNewBlock = (newBlockData, relativeToBlockId) => {
        const note = state.items.find(n => n.id === state.activeNoteId && n.type === 'note');
        if (!note) return;
        const currentIndex = note.blocks.findIndex(b => b.id === relativeToBlockId);
        const newBlock = { id: `block_${Date.now()}_${Math.random()}`, ...newBlockData };
        if (currentIndex > -1) {
            if (note.blocks[currentIndex].content === '') note.blocks.splice(currentIndex, 1, newBlock);
            else note.blocks.splice(currentIndex + 1, 0, newBlock);
        } else {
            note.blocks.push(newBlock);
        }
        saveState();
        renderEditor();
        setTimeout(() => {
            const newEl = document.querySelector(`[data-block-id="${newBlock.id}"] .editor-block, [data-block-id="${newBlock.id}"] code`);
            if (newEl) newEl.focus();
        }, 0);
    };
    const handleImageUpload = (relativeToBlockId) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = e => { const file = e.target.files[0]; const reader = new FileReader(); reader.onload = readerEvent => { insertNewBlock({ type: 'image', content: readerEvent.target.result }, relativeToBlockId); }; reader.readAsDataURL(file); };
        input.click();
    };

    // --- EVENT LISTENERS ---
    document.getElementById('new-note-btn').addEventListener('click', () => createNote());
    document.getElementById('new-folder-btn').addEventListener('click', () => createFolder());
    viewSwitcher.addEventListener('click', e => { if (e.target.classList.contains('view-btn')) setActiveView(e.target.dataset.view); });
    outlineListContainer.addEventListener('click', e => { const itemEl = e.target.closest('.tree-item'); if (!itemEl) return; const itemId = itemEl.dataset.id; const item = state.items.find(i => i.id === itemId); if (item.type === 'note') navigateToNote(itemId); else if (item.type === 'folder') { item.isCollapsed = !item.isCollapsed; saveState(); renderOutline(); } });
    editorBlocksContainer.addEventListener('input', e => { const blockEl = e.target.closest('.editor-block, code'); if (blockEl) { const wrapper = blockEl.closest('[data-block-id]'); const note = state.items.find(n => n.id === state.activeNoteId); const block = note.blocks.find(b => b.id === wrapper.dataset.blockId); block.content = block.type === 'code' ? blockEl.textContent : blockEl.innerHTML; saveState(); if (block.type !== 'code' && blockEl.textContent.trim() === '/') showCommandPalette('block'); } });
    editorBlocksContainer.addEventListener('keydown', e => { if (e.key === 'Tab' && document.activeElement.tagName === 'CODE') { e.preventDefault(); document.execCommand('insertText', false, '  '); } });
    editorBlocksContainer.addEventListener('paste', handlePaste);
    
    // --- Drag/Drop, Backlinks, Calendar Nav, Gestures ---
    let draggedItemId = null;
    outlineListContainer.addEventListener('dragstart', e => { const itemEl = e.target.closest('.tree-item'); if (itemEl) { draggedItemId = itemEl.dataset.id; e.dataTransfer.effectAllowed = 'move'; } });
    outlineListContainer.addEventListener('dragover', e => { e.preventDefault(); const targetEl = e.target.closest('.tree-item'); if (targetEl) { document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over')); const targetItem = state.items.find(i => i.id === targetEl.dataset.id); if (targetItem && targetItem.type === 'folder' && targetItem.id !== draggedItemId) targetEl.classList.add('drag-over'); } });
    outlineListContainer.addEventListener('dragleave', e => e.target.closest('.tree-item')?.classList.remove('drag-over'));
    outlineListContainer.addEventListener('drop', e => { e.preventDefault(); document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over')); const targetEl = e.target.closest('.tree-item'); if (targetEl && draggedItemId) { const targetItem = state.items.find(i => i.id === targetEl.dataset.id); const draggedItem = state.items.find(i => i.id === draggedItemId); if (targetItem && draggedItem && targetItem.type === 'folder' && targetItem.id !== draggedItem.id) { draggedItem.parentId = targetItem.id; saveState(); renderOutline(); } } draggedItemId = null; });
    boardView.addEventListener('dragstart', e => { if (e.target.classList.contains('kanban-card')) e.dataTransfer.setData('text/plain', JSON.stringify({ noteId: e.target.dataset.noteId, blockId: e.target.dataset.blockId })); });
    boardView.addEventListener('dragover', e => e.preventDefault());
    boardView.addEventListener('drop', e => { e.preventDefault(); const columnEl = e.target.closest('.kanban-column'); if (columnEl) { const { noteId, blockId } = JSON.parse(e.dataTransfer.getData('text/plain')); const targetStatus = columnEl.dataset.columnName; const note = state.items.find(n => n.id === noteId); const block = note.blocks.find(b => b.id === blockId); const text = block.content.substring(2); if (targetStatus === 'To-Do') block.content = '☐ ' + text; if (targetStatus === 'Done') block.content = '✅ ' + text; saveState(); renderKanbanBoard(); } });
    document.getElementById('calendar-prev-btn').addEventListener('click', () => { calendarDate.setMonth(calendarDate.getMonth() - 1); renderCalendar(); });
    document.getElementById('calendar-next-btn').addEventListener('click', () => { calendarDate.setMonth(calendarDate.getMonth() + 1); renderCalendar(); });
    calendarView.addEventListener('click', e => { const eventEl = e.target.closest('.calendar-event'); if (eventEl) navigateToNote(eventEl.dataset.noteId); });
    let touchStartX = 0; editorPanel.addEventListener('touchstart', e => { if (e.touches.length === 2) touchStartX = e.touches[0].clientX; }, { passive: true });
    editorPanel.addEventListener('touchend', e => { if (e.touches.length === 2 && touchStartX !== 0) { const touchEndX = e.changedTouches[0].clientX; const deltaX = touchEndX - touchStartX; if (Math.abs(deltaX) > 100) { if (deltaX > 0) navigateBack(); else navigateForward(); } touchStartX = 0; } }, { passive: true });

    // --- COMMAND PALETTE ---
    const closeCommandPalette = () => commandPaletteOverlay.classList.add('hidden');
    // ... Full command palette logic from previous steps
    
    // --- INITIALIZATION ---
    loadState();
    setActiveView('document');
    renderAll();
});