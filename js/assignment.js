const Assignment = {
  selectedId: null,

  render() {
    const assignments = DB.getAssignments();
    const today = new Date().toISOString().split('T')[0];

    // 월별 그룹화 (교육날짜 기준, 없으면 마감일 기준)
    const monthGroups = Array.from({ length: 12 }, (_, i) => {
      const month = String(i + 1).padStart(2, '0');
      const list = assignments.filter(a => {
        const ref = a.eduDate || a.dueDate || '';
        return ref.startsWith(`2026-${month}`);
      }).sort((a, b) => (a.dueDate || '') > (b.dueDate || '') ? 1 : -1);
      return { month: i + 1, label: `${i + 1}월`, list };
    });

    document.getElementById('content').innerHTML = `
      <div class="two-col">
        <div class="list-panel" style="max-height:calc(100vh - 160px);overflow-y:auto">
          <div class="panel-header" style="position:sticky;top:0;background:#fff;z-index:1">
            <h3>2026 과제 관리</h3>
            <button class="btn-primary" onclick="Assignment.openModal()">+ 과제 추가</button>
          </div>
          ${monthGroups.map(g => `
            <div class="month-group">
              <div class="month-group-header">
                <span>${g.label}</span>
                <span class="month-count">${g.list.length > 0 ? `${g.list.length}개` : ''}</span>
              </div>
              ${g.list.length ? g.list.map(a => {
                const rate = DB.calcSubmissionRate(a);
                const isOverdue = a.dueDate && a.dueDate < today;
                const targetEmps = DB.getAssignmentEmployees(a);
                return `<div class="list-item ${this.selectedId === a.id ? 'active' : ''}" onclick="Assignment.select('${a.id}')">
                  ${a.eduName ? `<div style="font-size:11px;color:#7c3aed;margin-bottom:2px;font-weight:600">📚 ${a.eduName}</div>` : ''}
                  <div class="list-item-title">${a.title}</div>
                  <div class="list-item-sub">대상: ${targetEmps.length}명${a.eduDate ? ' · 교육일: ' + a.eduDate : ''}${a.dueDate ? ' · 마감: ' + a.dueDate : ''}</div>
                  <div class="list-item-rate">
                    <div class="mini-bar-wrap"><div class="mini-bar ${rate >= 80 ? 'green' : rate >= 50 ? 'orange' : 'red'}" style="width:${rate}%"></div></div>
                    <span class="${rate >= 80 ? 'green' : rate >= 50 ? 'orange' : 'red'}">${rate}%</span>
                  </div>
                </div>`;
              }).join('') : `<div class="month-empty">-</div>`}
            </div>
          `).join('')}
        </div>

        <div class="detail-panel" id="assignment-detail">
          <div class="empty-state">← 과제를 선택하면<br>제출 현황을 볼 수 있습니다</div>
        </div>
      </div>

      <!-- 과제 추가/수정 모달 -->
      <div class="modal-overlay" id="modal" onclick="Assignment.closeModal(event)">
        <div class="modal modal-lg">
          <div class="modal-header">
            <h3 id="modal-title">과제 추가</h3>
            <button class="modal-close" onclick="Assignment.closeModal()">✕</button>
          </div>
          <form id="assignment-form" onsubmit="Assignment.saveForm(event)">
            <input type="hidden" id="form-id">

            <div class="form-group">
              <label>과제명 *</label>
              <input type="text" id="form-title" required placeholder="예) 작은얼굴 테크닉 복습 과제">
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>관련 교육명</label>
                <input type="text" id="form-edu-name" list="assign-edu-name-list" placeholder="교육명 선택 또는 직접 입력">
                <datalist id="assign-edu-name-list">
                  <option value="신규 입사자">
                  <option value="골드상하체후면">
                  <option value="바스트 상체라인">
                  <option value="클렌징/모델링/마무리">
                  <option value="RbL데콜테/석고">
                  <option value="끌링 작은얼굴 이목구비">
                  <option value="끌링 코어 트레이닝">
                  <option value="골드페이스라인">
                  <option value="작은얼굴">
                  <option value="이목구비">
                  <option value="뉴작은얼굴">
                  <option value="크레이지대칭">
                  <option value="슬리/스핀마이저">
                  <option value="DMTS/더마리젠">
                  <option value="페트/페라리/스피큘">
                  <option value="셀룰로우">
                  <option value="화이트벨트교육">
                  <option value="옐로우벨트교육">
                  <option value="퍼플벨트교육">
                  <option value="블루벨트교육">
                  <option value="레드벨트교육">
                  <option value="블랙벨트교육">
                </datalist>
              </div>
              <div class="form-group">
                <label>교육 날짜</label>
                <input type="date" id="form-edu-date" min="2026-01-01" max="2026-12-31">
              </div>
            </div>

            <div class="form-group">
              <label>과제 내용 *</label>
              <textarea id="form-desc" rows="3" required placeholder="어떤 과제인지 구체적으로 입력하세요&#10;예) 끌링 작은얼굴 테크닉 영상 촬영 후 제출, 도안 노트 작성 등"></textarea>
            </div>

            <div class="form-group">
              <label>마감일</label>
              <input type="date" id="form-due" min="2026-01-01" max="2026-12-31">
            </div>

            <div class="form-group">
              <label>과제 대상</label>
              <div class="emp-select-search-row">
                <input type="text" id="emp-search" placeholder="이름 검색..." oninput="Assignment.filterEmps(this.value)">
                <span id="emp-selected-count" class="emp-count-badge">0명 선택</span>
                <button type="button" class="btn-secondary btn-sm" onclick="Assignment.selectAllEmps()">전체 선택</button>
                <button type="button" class="btn-secondary btn-sm" onclick="Assignment.clearAllEmps()">전체 해제</button>
              </div>
              <div class="emp-checkbox-list" id="emp-checkbox-list">
                ${this._buildEmpCheckboxes()}
              </div>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-danger" id="btn-delete" onclick="Assignment.deleteAssignment()" style="display:none">삭제</button>
              <button type="button" class="btn-secondary" onclick="Assignment.closeModal()">취소</button>
              <button type="submit" class="btn-primary">저장</button>
            </div>
          </form>
        </div>
      </div>
    `;

    if (this.selectedId) this.renderDetail(this.selectedId);
  },

  _buildEmpCheckboxes() {
    const branches = DB.getBranches();
    const employees = DB.getEmployees();
    return branches.map(b => {
      const emps = employees.filter(e => e.branchId === b.id);
      if (!emps.length) return '';
      return `<div class="emp-branch-group" data-branch="${b.id}">
        <div class="emp-branch-header">
          <label class="checkbox-label" style="font-weight:700;color:#374151">
            <input type="checkbox" class="branch-all-cb" data-branch="${b.id}"
              onchange="Assignment.toggleBranchAll('${b.id}', this.checked)">
            ${b.name} <span class="emp-branch-count">(${emps.length}명)</span>
          </label>
        </div>
        <div class="emp-branch-members">
          ${emps.map(e => `<label class="checkbox-label emp-cb-label" data-name="${e.name}" data-branch="${b.id}">
            <input type="checkbox" class="emp-cb" name="emp" value="${e.id}" onchange="Assignment.updateSelCount()">
            <span class="emp-name">${e.name}</span>
            <span class="emp-role" style="font-size:11px">${e.role}</span>
            ${e.belt ? `<span class="belt-badge" style="font-size:10px;padding:1px 6px">${e.belt}</span>` : ''}
          </label>`).join('')}
        </div>
      </div>`;
    }).join('');
  },

  selectAllEmps() {
    document.querySelectorAll('.emp-cb').forEach(cb => cb.checked = true);
    document.querySelectorAll('.branch-all-cb').forEach(cb => { cb.checked = true; cb.indeterminate = false; });
    this.updateSelCount();
  },

  clearAllEmps() {
    document.querySelectorAll('.emp-cb').forEach(cb => cb.checked = false);
    document.querySelectorAll('.branch-all-cb').forEach(cb => { cb.checked = false; cb.indeterminate = false; });
    this.updateSelCount();
  },

  toggleBranchAll(branchId, checked) {
    document.querySelectorAll(`.emp-cb-label[data-branch="${branchId}"] .emp-cb`)
      .forEach(cb => { cb.checked = checked; });
    this.updateSelCount();
  },

  filterEmps(query) {
    const q = query.trim().toLowerCase();
    document.querySelectorAll('.emp-cb-label').forEach(label => {
      const name = label.dataset.name.toLowerCase();
      label.style.display = (!q || name.includes(q)) ? '' : 'none';
    });
    document.querySelectorAll('.emp-branch-group').forEach(grp => {
      const visible = [...grp.querySelectorAll('.emp-cb-label')].some(l => l.style.display !== 'none');
      grp.style.display = visible ? '' : 'none';
    });
  },

  updateSelCount() {
    const count = document.querySelectorAll('.emp-cb:checked').length;
    const el = document.getElementById('emp-selected-count');
    if (el) el.textContent = `${count}명 선택`;
    document.querySelectorAll('.emp-branch-group').forEach(grp => {
      const all = [...grp.querySelectorAll('.emp-cb')];
      const checked = all.filter(c => c.checked);
      const branchCb = grp.querySelector('.branch-all-cb');
      if (branchCb) {
        branchCb.checked = all.length > 0 && checked.length === all.length;
        branchCb.indeterminate = checked.length > 0 && checked.length < all.length;
      }
    });
  },

  select(id) {
    this.selectedId = id;
    this.render();
  },

  renderDetail(assignmentId) {
    const assignment = DB.getAssignments().find(a => a.id === assignmentId);
    if (!assignment) return;

    const branches = DB.getBranches();
    const submissions = DB.getSubmissions();
    const targetEmps = DB.getAssignmentEmployees(assignment);
    const rate = DB.calcSubmissionRate(assignment);
    const today = new Date().toISOString().split('T')[0];
    const isOverdue = assignment.dueDate && assignment.dueDate < today;

    const grouped = branches.map(b => {
      const emps = targetEmps.filter(e => e.branchId === b.id);
      if (!emps.length) return null;
      return { branch: b, emps };
    }).filter(Boolean);

    document.getElementById('assignment-detail').innerHTML = `
      <div class="detail-header">
        <h3>${assignment.title}</h3>
        <div class="detail-meta" style="display:flex;flex-wrap:wrap;gap:10px;margin-top:6px">
          ${assignment.eduName ? `<span style="background:#f3f0ff;color:#7c3aed;padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600">📚 ${assignment.eduName}</span>` : ''}
          ${assignment.eduDate ? `<span style="font-size:13px;color:#374151">교육일: <strong>${assignment.eduDate}</strong></span>` : ''}
          ${assignment.dueDate ? `<span style="font-size:13px;color:${isOverdue ? '#ef4444' : '#374151'}">마감: <strong>${assignment.dueDate}</strong>${isOverdue ? ' ⚠' : ''}</span>` : ''}
          <span style="font-size:13px;color:#374151">대상: <strong>${targetEmps.length}명</strong></span>
          <span style="font-size:13px">제출률: <strong class="${rate >= 80 ? 'green' : rate >= 50 ? 'orange' : 'red'}">${rate}%</strong></span>
        </div>
        ${assignment.description ? `
          <div style="margin-top:10px;padding:10px 14px;background:#f9fafb;border-left:3px solid #c9549a;border-radius:0 8px 8px 0;font-size:13px;color:#374151;white-space:pre-line">${assignment.description}</div>
        ` : ''}
        <div class="detail-actions" style="margin-top:10px">
          <button class="btn-secondary btn-sm" onclick="Assignment.openModal('${assignmentId}')">✏ 수정</button>
          <button class="btn-secondary btn-sm" onclick="Assignment.exportCSV('${assignmentId}')">📥 CSV 내보내기</button>
        </div>
      </div>
      <div class="employee-list">
        ${grouped.map(g => {
          const branchRate = DB.calcBranchRate(g.branch.id, assignment);
          return `<div class="branch-group">
            <div class="branch-group-header">
              ${g.branch.name}
              <span class="badge-rate ${branchRate.rate >= 80 ? 'green' : branchRate.rate >= 50 ? 'orange' : 'red'}">${branchRate.submitted}/${branchRate.total} (${branchRate.rate}%)</span>
            </div>
            ${g.emps.map(e => {
              const sub = submissions[`${assignmentId}_${e.id}`];
              const status = sub ? sub.status : 'pending';
              return `<div class="emp-row">
                <div class="emp-info">
                  <span class="emp-name">${e.name}</span>
                  <span class="emp-role">${e.role}</span>
                  ${e.belt ? `<span class="belt-badge">${e.belt}</span>` : ''}
                </div>
                <div class="emp-status">
                  ${status !== 'pending' ? `<span class="sub-date">${sub.submittedDate}</span>` : ''}
                  <button class="status-btn ${status}" onclick="Assignment.toggleStatus('${assignmentId}', '${e.id}')">
                    ${status === 'submitted' ? '✓ 제출완료' : status === 'late' ? '⚠ 지각제출' : '미제출'}
                  </button>
                </div>
              </div>`;
            }).join('')}
          </div>`;
        }).join('')}
      </div>
    `;
  },

  toggleStatus(assignmentId, employeeId) {
    const sub = DB.getSubmission(assignmentId, employeeId);
    const newStatus = (sub.status === 'submitted' || sub.status === 'late') ? 'pending' : 'submitted';
    DB.setSubmission(assignmentId, employeeId, newStatus);
    this.renderDetail(assignmentId);
    document.querySelectorAll('.list-item').forEach(el => {
      if (el.getAttribute('onclick')?.includes(assignmentId)) {
        const a = DB.getAssignments().find(x => x.id === assignmentId);
        const rate = DB.calcSubmissionRate(a);
        const bar = el.querySelector('.mini-bar');
        const rateEl = el.querySelector('.list-item-rate span');
        if (bar) bar.style.width = rate + '%';
        if (rateEl) rateEl.textContent = rate + '%';
      }
    });
  },

  openModal(id) {
    const form = document.getElementById('assignment-form');
    form.reset();
    document.getElementById('btn-delete').style.display = 'none';
    document.querySelectorAll('.emp-cb').forEach(cb => cb.checked = false);
    document.querySelectorAll('.branch-all-cb').forEach(cb => {
      cb.checked = false; cb.indeterminate = false;
    });
    this.updateSelCount();

    if (id) {
      const a = DB.getAssignments().find(x => x.id === id);
      document.getElementById('modal-title').textContent = '과제 수정';
      document.getElementById('form-id').value = a.id;
      document.getElementById('form-title').value = a.title;
      document.getElementById('form-due').value = a.dueDate || '';
      document.getElementById('form-edu-name').value = a.eduName || '';
      document.getElementById('form-edu-date').value = a.eduDate || '';
      document.getElementById('form-desc').value = a.description || '';
      document.getElementById('btn-delete').style.display = 'inline-block';

      if (a.targetType === 'all') {
        this.selectAllEmps();
      } else {
        (a.targetIds || []).forEach(empId => {
          const cb = document.querySelector(`.emp-cb[value="${empId}"]`);
          if (cb) cb.checked = true;
        });
        this.updateSelCount();
      }
    } else {
      document.getElementById('modal-title').textContent = '과제 추가';
      document.getElementById('form-id').value = '';
    }
    document.getElementById('modal').classList.add('active');
  },

  closeModal(e) {
    if (e && e.target !== document.getElementById('modal')) return;
    document.getElementById('modal').classList.remove('active');
  },

  saveForm(e) {
    e.preventDefault();
    const id = document.getElementById('form-id').value;
    const targetIds = [...document.querySelectorAll('.emp-cb:checked')].map(cb => cb.value);
    const targetType = targetIds.length === DB.getEmployees().length ? 'all' : 'individual';

    const data = {
      id: id || DB.genId(),
      title: document.getElementById('form-title').value.trim(),
      dueDate: document.getElementById('form-due').value,
      eduName: document.getElementById('form-edu-name').value.trim(),
      eduDate: document.getElementById('form-edu-date').value,
      description: document.getElementById('form-desc').value.trim(),
      targetType,
      targetIds,
      createdDate: id ? undefined : new Date().toISOString().split('T')[0]
    };

    const assignments = DB.getAssignments();
    if (id) {
      const idx = assignments.findIndex(a => a.id === id);
      data.createdDate = assignments[idx].createdDate;
      assignments[idx] = data;
    } else {
      assignments.push(data);
    }
    DB.saveAssignments(assignments);
    document.getElementById('modal').classList.remove('active');
    this.render();
  },

  deleteAssignment() {
    const id = document.getElementById('form-id').value;
    if (!confirm('이 과제를 삭제하시겠습니까?\n제출 현황도 모두 삭제됩니다.')) return;
    const submissions = DB.getSubmissions();
    Object.keys(submissions).forEach(k => { if (k.startsWith(id + '_')) delete submissions[k]; });
    DB.saveSubmissions(submissions);
    DB.saveAssignments(DB.getAssignments().filter(a => a.id !== id));
    if (this.selectedId === id) this.selectedId = null;
    document.getElementById('modal').classList.remove('active');
    this.render();
  },

  exportCSV(assignmentId) {
    const assignment = DB.getAssignments().find(a => a.id === assignmentId);
    const branches = DB.getBranches();
    const employees = DB.getAssignmentEmployees(assignment);
    const submissions = DB.getSubmissions();
    const rows = [['지점명', '직원명', '직책', '벨트', '관련교육명', '교육날짜', '과제명', '과제내용', '마감일', '제출상태', '제출일']];
    employees.forEach(e => {
      const branch = branches.find(b => b.id === e.branchId);
      const sub = submissions[`${assignmentId}_${e.id}`];
      rows.push([
        branch ? branch.name : '', e.name, e.role, e.belt || '',
        assignment.eduName || '', assignment.eduDate || '',
        assignment.title, assignment.description || '', assignment.dueDate || '',
        sub ? (sub.status === 'submitted' ? '제출완료' : '지각제출') : '미제출',
        sub ? sub.submittedDate : ''
      ]);
    });
    const csv = '﻿' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${assignment.title}_제출현황.csv`;
    a.click(); URL.revokeObjectURL(url);
  }
};
