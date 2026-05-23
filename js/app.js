const App = {
  currentTab: 'dashboard',

  init() {
    DB.initSampleData();
    this.renderTab(this.currentTab);

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.currentTab = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.renderTab(this.currentTab);
      });
    });
  },

  renderTab(tab) {
    Assignment.selectedId = Assignment.selectedId || null;
    if (tab === 'dashboard') Dashboard.render();
    else if (tab === 'evaluation') Evaluation.render();
    else if (tab === 'assignment') Assignment.render();
    else if (tab === 'branch') Branch.render();
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
