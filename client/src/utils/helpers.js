export const tables = Array.from({ length: 12 }, (_, i) => `Table ${i + 1}`);

export const showToast = (message, type = 'success') => {
  const toast = document.createElement('div');
  toast.className = 'toast';
  const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
  const color = type === 'success' ? 'var(--success)' : 'var(--danger)';
  toast.innerHTML = `<i class="fa-solid ${icon}" style="color:${color}"></i> ${message}`;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideUp 0.3s ease reverse forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
};

export const getWhatsAppUrl = (phoneWithCode, text) => {
  const clean = (phoneWithCode || '').replace(/\D/g, '');
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
};
