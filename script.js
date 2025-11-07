// Default websites data
const defaultWebsites = [
    { id: 1, name: 'Google', url: 'https://www.google.com', category: '工具', icon: '🔍', order: 1 },
    { id: 2, name: 'GitHub', url: 'https://github.com', category: '工具', icon: '💻', order: 2 },
    { id: 3, name: 'YouTube', url: 'https://www.youtube.com', category: '娱乐', icon: '📺', order: 3 },
    { id: 4, name: 'Wikipedia', url: 'https://www.wikipedia.org', category: '学习', icon: '📚', order: 4 },
    { id: 5, name: 'Amazon', url: 'https://www.amazon.com', category: '购物', icon: '🛒', order: 5 },
    { id: 6, name: 'Twitter', url: 'https://twitter.com', category: '娱乐', icon: '🐦', order: 6 },
    { id: 7, name: 'Stack Overflow', url: 'https://stackoverflow.com', category: '学习', icon: '💡', order: 7 },
    { id: 8, name: 'Netflix', url: 'https://www.netflix.com', category: '娱乐', icon: '🎬', order: 8 }
];

// State
let websites = [];
let categories = ['工具', '娱乐', '学习', '购物'];
let currentCategory = 'all';
let currentTheme = 'neon';
let editingWebsiteId = null;
let deleteWebsiteId = null;

// DOM Elements
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const themeBtn = document.getElementById('themeBtn');
const themeModal = document.getElementById('themeModal');
const closeThemeModal = document.getElementById('closeThemeModal');
const themeCards = document.querySelectorAll('.theme-card');
const clock = document.getElementById('clock');
const dateElement = document.getElementById('date');
const categoryTabs = document.querySelector('.category-tabs');
const websitesGrid = document.getElementById('websitesGrid');
const addWebsiteBtn = document.getElementById('addWebsiteBtn');
const websiteModal = document.getElementById('websiteModal');
const closeModal = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const websiteForm = document.getElementById('websiteForm');
const deleteModal = document.getElementById('deleteModal');
const closeDeleteModal = document.getElementById('closeDeleteModal');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const importModal = document.getElementById('importModal');
const closeImportModal = document.getElementById('closeImportModal');
const cancelImportBtn = document.getElementById('cancelImportBtn');
const confirmImportBtn = document.getElementById('confirmImportBtn');
const importFileInput = document.getElementById('importFileInput');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initClock();
    initEventListeners();
    renderWebsites();
});

// Load data from storage
function loadData() {
    chrome.storage.sync.get(['websites', 'categories', 'theme'], (result) => {
        websites = result.websites || defaultWebsites;
        categories = result.categories || ['工具', '娱乐', '学习', '购物'];
        currentTheme = result.theme || 'neon';
        
        // Apply theme
        document.body.setAttribute('data-theme', currentTheme);
        updateActiveThemeCard();
        
        // Render categories
        renderCategories();
        
        // Render websites
        renderWebsites();
    });
}

// Save data to storage
function saveData() {
    chrome.storage.sync.set({
        websites: websites,
        categories: categories,
        theme: currentTheme
    });
}

// Initialize clock
function initClock() {
    function updateClock() {
        const now = new Date();
        
        // Update time
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        clock.textContent = `${hours}:${minutes}:${seconds}`;
        
        // Update date
        const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
        dateElement.textContent = now.toLocaleDateString('zh-CN', options);
    }
    
    updateClock();
    setInterval(updateClock, 1000);
}

// Initialize event listeners
function initEventListeners() {
    // Export button
    exportBtn.addEventListener('click', () => {
        exportData();
    });
    
    // Import button
    importBtn.addEventListener('click', () => {
        importModal.classList.add('active');
    });
    
    // Theme button
    themeBtn.addEventListener('click', () => {
        themeModal.classList.add('active');
    });
    
    closeThemeModal.addEventListener('click', () => {
        themeModal.classList.remove('active');
    });
    
    // Theme cards
    themeCards.forEach(card => {
        card.addEventListener('click', () => {
            const theme = card.getAttribute('data-theme');
            currentTheme = theme;
            document.body.setAttribute('data-theme', theme);
            updateActiveThemeCard();
            saveData();
        });
    });
    
    // Close modal when clicking outside
    themeModal.addEventListener('click', (e) => {
        if (e.target === themeModal) {
            themeModal.classList.remove('active');
        }
    });
    
    // Add website button
    addWebsiteBtn.addEventListener('click', () => {
        openWebsiteModal();
    });
    
    // Close website modal
    closeModal.addEventListener('click', () => {
        websiteModal.classList.remove('active');
    });
    
    cancelBtn.addEventListener('click', () => {
        websiteModal.classList.remove('active');
    });
    
    websiteModal.addEventListener('click', (e) => {
        if (e.target === websiteModal) {
            websiteModal.classList.remove('active');
        }
    });
    
    // Website form submit
    websiteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveWebsite();
    });
    
    // Delete modal
    closeDeleteModal.addEventListener('click', () => {
        deleteModal.classList.remove('active');
    });
    
    cancelDeleteBtn.addEventListener('click', () => {
        deleteModal.classList.remove('active');
    });
    
    confirmDeleteBtn.addEventListener('click', () => {
        deleteWebsite();
    });
    
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) {
            deleteModal.classList.remove('active');
        }
    });
    
    // Import modal
    closeImportModal.addEventListener('click', () => {
        importModal.classList.remove('active');
    });
    
    cancelImportBtn.addEventListener('click', () => {
        importModal.classList.remove('active');
    });
    
    confirmImportBtn.addEventListener('click', () => {
        importDataFromFile();
    });
    
    importModal.addEventListener('click', (e) => {
        if (e.target === importModal) {
            importModal.classList.remove('active');
        }
    });
}

// Update active theme card
function updateActiveThemeCard() {
    themeCards.forEach(card => {
        if (card.getAttribute('data-theme') === currentTheme) {
            card.classList.add('active');
        } else {
            card.classList.remove('active');
        }
    });
}

// Render categories
function renderCategories() {
    // Clear existing tabs (except "全部" and add button)
    const existingTabs = categoryTabs.querySelectorAll('.category-tab:not([data-category="all"])');
    existingTabs.forEach(tab => tab.remove());
    
    // Add category tabs
    const addCategoryBtn = categoryTabs.querySelector('.add-category-btn');
    
    categories.forEach(category => {
        const tab = document.createElement('button');
        tab.className = 'category-tab';
        tab.setAttribute('data-category', category);
        tab.textContent = category;
        
        tab.addEventListener('click', () => {
            currentCategory = category;
            updateActiveCategoryTab();
            renderWebsites();
        });
        
        categoryTabs.insertBefore(tab, addCategoryBtn);
    });
    
    // Update category select in form
    updateCategorySelect();
    
    // Add event listener to "全部" tab
    const allTab = categoryTabs.querySelector('[data-category="all"]');
    allTab.addEventListener('click', () => {
        currentCategory = 'all';
        updateActiveCategoryTab();
        renderWebsites();
    });
    
    updateActiveCategoryTab();
}

// Update active category tab
function updateActiveCategoryTab() {
    const tabs = categoryTabs.querySelectorAll('.category-tab');
    tabs.forEach(tab => {
        if (tab.getAttribute('data-category') === currentCategory) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });
}

// Update category select options
function updateCategorySelect() {
    const select = document.getElementById('websiteCategory');
    // Clear existing options except the first one
    while (select.options.length > 1) {
        select.remove(1);
    }
    
    // Add category options
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
    });
}

// Render websites
function renderWebsites() {
    websitesGrid.innerHTML = '';
    
    // Filter websites by category
    let filteredWebsites = websites;
    if (currentCategory !== 'all') {
        filteredWebsites = websites.filter(site => site.category === currentCategory);
    }
    
    // Sort by order
    filteredWebsites.sort((a, b) => (a.order || 0) - (b.order || 0));
    
    // Render website cards
    filteredWebsites.forEach(site => {
        const card = createWebsiteCard(site);
        websitesGrid.appendChild(card);
    });
    
    // Show message if no websites
    if (filteredWebsites.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.style.gridColumn = '1 / -1';
        emptyMessage.style.textAlign = 'center';
        emptyMessage.style.padding = '40px';
        emptyMessage.style.color = 'var(--text-secondary)';
        emptyMessage.textContent = '暂无网站，点击下方按钮添加';
        websitesGrid.appendChild(emptyMessage);
    }
}

// Create website card
function createWebsiteCard(site) {
    const card = document.createElement('div');
    card.className = 'website-card';
    
    // Get domain for display
    let displayUrl = site.url;
    try {
        const url = new URL(site.url);
        displayUrl = url.hostname.replace('www.', '');
    } catch (e) {
        // Keep original URL if parsing fails
    }
    
    card.innerHTML = `
        <div class="website-card-content">
            <div class="website-icon">${site.icon || '🌐'}</div>
            <div class="website-name">${site.name}</div>
            <div class="website-url">${displayUrl}</div>
        </div>
        <div class="website-actions">
            <button class="action-btn edit-btn" title="编辑">✏️</button>
            <button class="action-btn delete-btn" title="删除">🗑️</button>
        </div>
    `;
    
    // Click to open website
    card.addEventListener('click', (e) => {
        if (!e.target.closest('.website-actions')) {
            chrome.tabs.create({ url: site.url });
        }
    });
    
    // Edit button
    const editBtn = card.querySelector('.edit-btn');
    editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openWebsiteModal(site);
    });
    
    // Delete button
    const deleteBtn = card.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openDeleteModal(site);
    });
    
    return card;
}

// Open website modal
function openWebsiteModal(site = null) {
    editingWebsiteId = site ? site.id : null;
    
    const modalTitle = document.getElementById('modalTitle');
    const urlInput = document.getElementById('websiteUrl');
    const nameInput = document.getElementById('websiteName');
    const categorySelect = document.getElementById('websiteCategory');
    const iconInput = document.getElementById('websiteIcon');
    
    if (site) {
        modalTitle.textContent = '编辑网站';
        urlInput.value = site.url;
        nameInput.value = site.name;
        categorySelect.value = site.category;
        iconInput.value = site.icon || '';
    } else {
        modalTitle.textContent = '添加网站';
        websiteForm.reset();
    }
    
    websiteModal.classList.add('active');
    urlInput.focus();
}

// Save website
function saveWebsite() {
    const urlInput = document.getElementById('websiteUrl');
    const nameInput = document.getElementById('websiteName');
    const categorySelect = document.getElementById('websiteCategory');
    const iconInput = document.getElementById('websiteIcon');
    
    const websiteData = {
        url: urlInput.value,
        name: nameInput.value,
        category: categorySelect.value,
        icon: iconInput.value || '🌐',
        order: editingWebsiteId ? 
            websites.find(w => w.id === editingWebsiteId).order : 
            websites.length + 1
    };
    
    if (editingWebsiteId) {
        // Update existing website
        const index = websites.findIndex(w => w.id === editingWebsiteId);
        websites[index] = { ...websites[index], ...websiteData };
    } else {
        // Add new website
        websiteData.id = Date.now();
        websites.push(websiteData);
    }
    
    saveData();
    renderWebsites();
    websiteModal.classList.remove('active');
    websiteForm.reset();
}

// Open delete modal
function openDeleteModal(site) {
    deleteWebsiteId = site.id;
    document.getElementById('deleteWebsiteName').textContent = site.name;
    deleteModal.classList.add('active');
}

// Delete website
function deleteWebsite() {
    websites = websites.filter(w => w.id !== deleteWebsiteId);
    saveData();
    renderWebsites();
    deleteModal.classList.remove('active');
    deleteWebsiteId = null;
}

// Export data
function exportData() {
    const exportData = {
        websites: websites,
        categories: categories,
        theme: currentTheme,
        exportDate: new Date().toISOString(),
        version: '1.0.0'
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `charlie-nav-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // Show success message
    showNotification('数据导出成功！', 'success');
}

// Import data from file
function importDataFromFile() {
    const file = importFileInput.files[0];
    
    if (!file) {
        showNotification('请选择要导入的文件', 'error');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            
            // Validate imported data
            if (!importedData.websites || !Array.isArray(importedData.websites)) {
                throw new Error('Invalid data format');
            }
            
            // Import data
            websites = importedData.websites;
            categories = importedData.categories || ['工具', '娱乐', '学习', '购物'];
            currentTheme = importedData.theme || 'neon';
            
            // Apply theme
            document.body.setAttribute('data-theme', currentTheme);
            updateActiveThemeCard();
            
            // Save to storage
            saveData();
            
            // Re-render
            renderCategories();
            renderWebsites();
            
            // Close modal
            importModal.classList.remove('active');
            importFileInput.value = '';
            
            // Show success message
            showNotification('数据导入成功！', 'success');
            
        } catch (error) {
            console.error('Import error:', error);
            showNotification('导入失败：文件格式不正确', 'error');
        }
    };
    
    reader.onerror = function() {
        showNotification('读取文件失败', 'error');
    };
    
    reader.readAsText(file);
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${type === 'success' ? 'var(--primary-color)' : '#dc3545'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 5px 20px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}
