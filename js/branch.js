const Branch = {
  selectedBranchId: null,

  TYPE_META: {
    academy: { label: '끌리메캠퍼스오프라인 교육', color: '#7c3aed' },
    field:   { label: '현장교육',                  color: '#0891b2' },
    belt:    { label: '벨트교육',                   color: '#c9549a' }
  },

  render() {
    const branches = DB.getBranches();
    const employees = DB.getEmployees();

    document.getElementById('content').innerHTML = `
      <div class="two-col">
        <div class="list-panel">
          <div class="panel-header">
            <h3>지점 목록</h3>
            <button class="btn-primary" onclick="Branch.openBranchModal()">+ 지점 추가</button>
          </div>
          ${branches.map(b => {
            const count = employees.filter(e => e.branchId === b.id).length;
            return `<div class="list-item ${this.selectedBranchId === b.id ? 'active' : ''}" onclick="Branch.selectBranch('${b.id}')">
              <div class="list-item-title">${b.name}</div>
              <div class="list-item-sub">${count}명</div>
            </div>`;
          }).join('')}
        </div>
        <div class="detail-panel" id="branch-detail">
          ${this.selectedBranchId
            ? this.renderBranchDetail(this.selectedBranchId)
            : `<div class="empty-state">← 지점을 선택하면<br>직원 목록을 볼 수 있습니다</div>`}
        </div>
      </div>

      <!-- 지점 추가/수정 모달 -->
      <div class="modal-overlay" id="branch-modal" onclick="Branch.closeModal('branch-modal', event)">
        <div class="modal">
          <div class="modal-header">
            <h3 id="branch-modal-title">지점 추가</h3>
            <button class="modal-close" onclick="Branch.closeModal('branch-modal')">✕</button>
          </div>
          <form onsubmit="Branch.saveBranch(event)">
            <input type="hidden" id="branch-form-id">
            <div class="form-group">
              <label>지점명 *</label>
              <input type="text" id="branch-form-name" required placeholder="예: 강남점">
            </div>
            <div class="modal-actions">
              <button type="button" class="btn-danger" id="branch-btn-delete" onclick="Branch.deleteBranch()" style="display:none">삭제</button>
              <button type="button" class="btn-secondary" onclick="Branch.closeModal('branch-modal')">취소</button>
              <button type="submit" class="btn-primary">저장</button>
            </div>
          </form>
        </div>
      </div>

      <!-- 직원 추가/수정 모달 -->
      <div class="modal-overlay" id="emp-modal" onclick="Branch.closeModal('emp-modal', event)">
        <div class="modal">
          <div class="modal-header">
            <h3 id="emp-modal-title">직원 추가</h3>
            <button class="modal-close" onclick="Branch.closeModal('emp-modal')">✕</button>
          </div>
          <form onsubmit="Branch.saveEmployee(event)">
            <input type="hidden" id="emp-form-id">
            <input type="hidden" id="emp-form-branch">
            <div class="form-group">
              <label>이름 *</label>
              <input type="text" id="emp-form-name" required placeholder="직원 이름">
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>직책 *</label>
                <select id="emp-form-role" required>
                  <option value="">선택</option>
                  <option>뷰티스트</option>
                  <option>뷰티매니저</option>
                </select>
              </div>
              <div class="form-group">
                <label>벨트</label>
                <select id="emp-form-belt">
                  <option value="">미지정</option>
                  <option>화이트</option>
                  <option>옐로우</option>
                  <option>퍼플</option>
                  <option>블루</option>
                  <option>레드</option>
                  <option>블랙</option>
                  <option>실버</option>
                  <option>골드</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label>연락처</label>
              <input type="tel" id="emp-form-phone" placeholder="010-0000-0000">
            </div>
            <div class="modal-actions">
              <button type="button" class="btn-danger" id="emp-btn-delete" onclick="Branch.deleteEmployee()" style="display:none">삭제</button>
              <button type="button" class="btn-secondary" onclick="Branch.closeModal('emp-modal')">취소</button>
              <button type="submit" class="btn-primary">저장</button>
            </div>
          </form>
        </div>
      </div>

      <!-- 직원 교육 프로필 모달 -->
      <div class="modal-overlay" id="profile-modal" onclick="Branch.closeProfileModal(event)">
        <div class="modal modal-profile">
          <div class="modal-header">
            <div>
              <h3 id="profile-name" style="margin-bottom:6px"></h3>
              <div id="profile-meta"></div>
            </div>
            <div style="display:flex;gap:8px;align-items:flex-start">
              <button class="btn-secondary btn-sm" id="profile-edit-btn">✏ 정보 수정</button>
              <button class="modal-close" onclick="Branch.closeProfileModal()">✕</button>
            </div>
          </div>
          <div id="profile-body" style="padding:0 4px"></div>
        </div>
      </div>
    `;
  },

  renderBranchDetail(branchId) {
    const branch = DB.getBranches().find(b => b.id === branchId);
    if (!branch) return '';
    const employees = DB.getEmployees().filter(e => e.branchId === branchId);

    return `
      <div class="detail-header">
        <h3>${branch.name}</h3>
        <div class="detail-actions">
          <button class="btn-secondary btn-sm" onclick="Branch.openBranchModal('${branchId}')">✏ 지점 수정</button>
          <button class="btn-secondary btn-sm" onclick="Branch.openEmpModal('', '${branchId}')">+ 직원 추가</button>
          <button class="btn-secondary btn-sm" onclick="Branch.exportCSV('${branchId}')">📥 CSV</button>
        </div>
      </div>
      <div class="employee-list">
        ${employees.length ? employees.map(e => `
          <div class="emp-row">
            <div class="emp-info emp-clickable" onclick="Branch.openProfileModal('${e.id}')">
              <span class="emp-name">${e.name}</span>
              <span class="emp-role">${e.role}</span>
              ${e.belt ? `<span class="belt-badge">${e.belt}</span>` : ''}
            </div>
            <div class="emp-status">
              ${e.phone ? `<span class="emp-phone">${e.phone}</span>` : ''}
              <button class="btn-secondary btn-sm" onclick="event.stopPropagation();Branch.openEmpModal('${e.id}', '${branchId}')">수정</button>
            </div>
          </div>
        `).join('') : `<div class="empty-state-sm">등록된 직원이 없습니다</div>`}
      </div>
    `;
  },

  openProfileModal(empId) {
    const emp = DB.getEmployees().find(e => e.id === empId);
    if (!emp) return;
    const branch = DB.getBranches().find(b => b.id === emp.branchId);
    const sessions = DB.getSessions();
    const allEvals = DB.getEvaluations();

    // 이 직원이 포함된 세션 필터
    const empSessions = sessions.filter(s => {
      const targets = DB.getAssignmentEmployees(s);
      return targets.some(t => t.id === empId);
    });

    document.getElementById('profile-name').textContent = emp.name;
    document.getElementById('profile-meta').innerHTML = `
      <span class="emp-role">${emp.role}</span>
      ${emp.belt ? `<span class="belt-badge" style="margin-left:6px">${emp.belt}</span>` : ''}
      ${branch ? `<span style="color:#9ca3af;margin-left:8px">${branch.name}</span>` : ''}
      ${emp.phone ? `<span style="color:#9ca3af;margin-left:8px">${emp.phone}</span>` : ''}
    `;
    document.getElementById('profile-edit-btn').onclick = () => {
      Branch.closeProfileModal();
      setTimeout(() => Branch.openEmpModal(empId, emp.branchId), 50);
    };

    const scoreClass = (score, max) => {
      if (!max) return 'green';
      const pct = score / max * 100;
      return pct >= 80 ? 'green' : pct >= 60 ? 'orange' : 'red';
    };

    const typeSections = Object.entries(this.TYPE_META).map(([typeKey, meta]) => {
      const typeSessions = empSessions.filter(s => s.type === typeKey)
        .sort((a, b) => b.startDate.localeCompare(a.startDate));

      const sessionsHtml = typeSessions.length
        ? typeSessions.map(s => {
            const ev = allEvals.find(ev => ev.sessionId === s.id && ev.employeeId === empId);
            const theoryMax = (s.theoryCriteria || []).reduce((sum, c) => sum + c.maxScore, 0);
            const pracMax   = (s.practicalCriteria || []).reduce((sum, c) => sum + c.maxScore, 0);
            const totalMax  = theoryMax + pracMax;

            return `<div class="profile-session-row">
              <div class="profile-session-info">
                <span class="profile-session-name">${s.name}</span>
                <span class="profile-session-date">${s.startDate}${s.endDate !== s.startDate ? ` ~ ${s.endDate}` : ''} · 강사 ${s.instructor}</span>
              </div>
              ${ev ? `
                <div class="profile-score-row">
                  ${theoryMax ? `<span class="profile-score-chip">이론 <strong>${ev.theoryTotal}</strong>/${theoryMax}</span>` : ''}
                  ${pracMax   ? `<span class="profile-score-chip">실기 <strong>${ev.practicalTotal}</strong>/${pracMax}</span>` : ''}
                  <span class="profile-score-chip total ${scoreClass(ev.totalScore, totalMax)}">
                    합계 <strong>${ev.totalScore}</strong>${totalMax ? `/${totalMax}점` : '점'}
                  </span>
                </div>
                ${ev.feedback ? `<div class="profile-feedback">"${ev.feedback}"</div>` : ''}
              ` : `<div class="profile-no-eval">평가 미입력</div>`}
            </div>`;
          }).join('')
        : `<div class="profile-no-history">교육 이력 없음</div>`;

      return `<div class="profile-type-section">
        <div class="profile-type-header" style="background:${meta.color}12;border-left:4px solid ${meta.color}">
          <span style="color:${meta.color};font-weight:700">${meta.label}</span>
          <span class="profile-type-count" style="background:${meta.color}20;color:${meta.color}">${typeSessions.length}회</span>
        </div>
        <div class="profile-type-body">${sessionsHtml}</div>
      </div>`;
    }).join('');

    document.getElementById('profile-body').innerHTML = typeSections;
    document.getElementById('profile-modal').classList.add('active');
  },

  closeProfileModal(e) {
    if (e && e.target !== document.getElementById('profile-modal')) return;
    document.getElementById('profile-modal').classList.remove('active');
  },

  selectBranch(id) {
    this.selectedBranchId = id;
    this.render();
  },

  openBranchModal(id) {
    document.getElementById('branch-form-id').value = id || '';
    document.getElementById('branch-form-name').value = id
      ? (DB.getBranches().find(b => b.id === id)?.name || '') : '';
    document.getElementById('branch-modal-title').textContent = id ? '지점 수정' : '지점 추가';
    document.getElementById('branch-btn-delete').style.display = id ? 'inline-block' : 'none';
    document.getElementById('branch-modal').classList.add('active');
  },

  saveBranch(e) {
    e.preventDefault();
    const id = document.getElementById('branch-form-id').value;
    const name = document.getElementById('branch-form-name').value.trim();
    const branches = DB.getBranches();
    if (id) {
      branches.find(b => b.id === id).name = name;
    } else {
      branches.push({ id: DB.genId(), name });
    }
    DB.saveBranches(branches);
    this.closeModal('branch-modal');
    this.render();
  },

  deleteBranch() {
    const id = document.getElementById('branch-form-id').value;
    const empCount = DB.getEmployees().filter(e => e.branchId === id).length;
    if (!confirm(`이 지점을 삭제하시겠습니까?\n소속 직원 ${empCount}명의 데이터도 모두 삭제됩니다.`)) return;
    DB.saveBranches(DB.getBranches().filter(b => b.id !== id));
    DB.saveEmployees(DB.getEmployees().filter(e => e.branchId !== id));
    if (this.selectedBranchId === id) this.selectedBranchId = null;
    this.closeModal('branch-modal');
    this.render();
  },

  openEmpModal(empId, branchId) {
    document.getElementById('emp-form-id').value = empId || '';
    document.getElementById('emp-form-branch').value = branchId;
    document.getElementById('emp-modal-title').textContent = empId ? '직원 수정' : '직원 추가';
    document.getElementById('emp-btn-delete').style.display = empId ? 'inline-block' : 'none';
    if (empId) {
      const e = DB.getEmployees().find(x => x.id === empId);
      document.getElementById('emp-form-name').value = e.name;
      document.getElementById('emp-form-role').value = e.role;
      document.getElementById('emp-form-belt').value = e.belt || '';
      document.getElementById('emp-form-phone').value = e.phone || '';
    } else {
      document.getElementById('emp-form-name').value = '';
      document.getElementById('emp-form-role').value = '';
      document.getElementById('emp-form-belt').value = '';
      document.getElementById('emp-form-phone').value = '';
    }
    document.getElementById('emp-modal').classList.add('active');
  },

  saveEmployee(e) {
    e.preventDefault();
    const id = document.getElementById('emp-form-id').value;
    const data = {
      id: id || DB.genId(),
      name: document.getElementById('emp-form-name').value.trim(),
      role: document.getElementById('emp-form-role').value,
      belt: document.getElementById('emp-form-belt').value,
      phone: document.getElementById('emp-form-phone').value.trim(),
      branchId: document.getElementById('emp-form-branch').value
    };
    const employees = DB.getEmployees();
    if (id) {
      employees[employees.findIndex(x => x.id === id)] = data;
    } else {
      employees.push(data);
    }
    DB.saveEmployees(employees);
    this.closeModal('emp-modal');
    this.render();
  },

  deleteEmployee() {
    const id = document.getElementById('emp-form-id').value;
    if (!confirm('이 직원을 삭제하시겠습니까?')) return;
    DB.saveEmployees(DB.getEmployees().filter(e => e.id !== id));
    this.closeModal('emp-modal');
    this.render();
  },

  closeModal(modalId, e) {
    if (e && e.target !== document.getElementById(modalId)) return;
    document.getElementById(modalId).classList.remove('active');
  },

  exportCSV(branchId) {
    const branch = DB.getBranches().find(b => b.id === branchId);
    const employees = DB.getEmployees().filter(e => e.branchId === branchId);
    const rows = [['이름', '직책', '벨트', '연락처']];
    employees.forEach(e => rows.push([e.name, e.role, e.belt || '', e.phone || '']));
    const csv = '﻿' + rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${branch.name}_직원목록.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
};
