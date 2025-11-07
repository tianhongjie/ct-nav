// Background script for handling extension icon clicks

// Listen for extension icon clicks
chrome.action.onClicked.addListener((tab) => {
    // Open the navigation page in a new tab
    chrome.tabs.create({
        url: chrome.runtime.getURL('index.html')
    });
});
