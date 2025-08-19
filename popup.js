document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('toggleHide');
  const closeBtn = document.getElementById('closeBtn');

  function setToggleState(value) {
    toggle.checked = !!value;
  }

  if (chrome && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get({ hideEnabled: true }, (items) => {
      setToggleState(items.hideEnabled);
    });

    toggle.addEventListener('change', () => {
      chrome.storage.local.set({ hideEnabled: toggle.checked });
    });
  } else {
    setToggleState(true);
  }

  closeBtn.addEventListener('click', () => window.close());
});
