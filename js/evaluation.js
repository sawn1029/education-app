const Evaluation = {
  selectedId: null,
  _currentSession: null,
  _criteriaCounter: 0,

  TYPE_LABELS: {
    academy: '끌리메캠퍼스오프라인',
    field: '현장교육',
    belt: '벨트교육',
    whiteBelt: '화이트벨트교육',
    yellowBelt: '옐로우벨트교육',
    purpleBelt: '퍼플벨트교육',
    blueBelt: '블루벨트교육',
    redBelt: '레드벨트교육',
    blackBelt: '블랙벨트교육',
  },
  TYPE_COLORS: {
    academy: '#7c3aed',
    field: '#0891b2',
    belt: '#c9549a',
    whiteBelt: '#6b7280',
    yellowBelt: '#d97706',
    purpleBelt: '#7c3aed',
    blueBelt: '#2563eb',
    redBelt: '#dc2626',
    blackBelt: '#1f2937',
  },
  BELT_ORDER: ['화이트', '옐로우', '퍼플', '블루', '레드', '블랙', '실버', '골드'],

  _getTypes(s) {
    return s.types || (s.type ? [s.type] : ['academy']);
  },

  DEFAULT_CRITERIA: {
    academy: [
      { name: '[이미지메이킹] 헤어', maxScore: 6 },
      { name: '[이미지메이킹] 메이크업', maxScore: 6 },
      { name: '[이미지메이킹] 유니폼 및 이너웨어', maxScore: 6 },
      { name: '[이미지메이킹] 신발', maxScore: 6 },
      { name: '[이미지메이킹] 악세사리', maxScore: 6 },
      { name: '[사전 준비] 온라인 캠퍼스 사전 학습', maxScore: 5 },
      { name: '[사전 준비] 준비물', maxScore: 5 },
      { name: '[사전 준비] 베드 및 트롤리 세팅', maxScore: 5 },
      { name: '[사전 준비] 시간 준수', maxScore: 5 },
      { name: '[테크닉] 정확성', maxScore: 10 },
      { name: '[테크닉] 이해도', maxScore: 10 },
      { name: '[테크닉] 밀착력', maxScore: 10 },
      { name: '[준비사항 및 위생] 위생관리', maxScore: 5 },
      { name: '[준비사항 및 위생] 마감정리', maxScore: 5 },
      { name: '[사후 과제] 과제이행여부', maxScore: 10 },
    ],
    field: [
      { name: '[고객응대] 고객맞이', maxScore: 5 },
      { name: '[고객응대] 고객안내', maxScore: 5 },
      { name: '[관리 전] 이미지메이킹 - 헤어', maxScore: 4 },
      { name: '[관리 전] 이미지메이킹 - 메이크업', maxScore: 4 },
      { name: '[관리 전] 이미지메이킹 - 유니폼 및 이너웨어', maxScore: 4 },
      { name: '[관리 전] 이미지메이킹 - 신발', maxScore: 4 },
      { name: '[관리 전] 이미지메이킹 - 악세사리', maxScore: 4 },
      { name: '[관리 중] 관리 전 멘트', maxScore: 10 },
      { name: '[관리 중] 연결성', maxScore: 10 },
      { name: '[관리 중] 정확성', maxScore: 10 },
      { name: '[관리 중] 밀착력', maxScore: 10 },
      { name: '[관리 후] 관리 후 멘트', maxScore: 5 },
      { name: '[관리 후] 베드 및 뷰티 트롤리 정리', maxScore: 5 },
      { name: '[관리 후] 마감 및 위생관리', maxScore: 5 },
      { name: '[관리 후] 고객 배웅', maxScore: 5 },
      { name: '[사후 과제] 과제이행여부', maxScore: 10 },
    ],
    get belt() { return this.academy; },
    get whiteBelt() { return this.academy; },
    get yellowBelt() { return this.academy; },
    get purpleBelt() { return this.academy; },
    get blueBelt() { return this.academy; },
    get redBelt() { return this.academy; },
    get blackBelt() { return this.academy; },
  },

  render() {
    const sessions = DB.getSessions().sort((a, b) => b.startDate.localeCompare(a.startDate));
    const branches = DB.getBranches();

    // 월별 세션 그룹화 (1~12월)
    const monthGroups = Array.from({ length: 12 }, (_, i) => {
      const month = String(i + 1).padStart(2, '0');
      return {
        month: i + 1,
        label: `${i + 1}월`,
        sessions: sessions.filter(s => s.startDate.startsWith(`2026-${month}`))
      };
    });

    document.getElementById('content').innerHTML = `
      <div class="two-col">
        <div class="list-panel" style="max-height:calc(100vh - 160px);overflow-y:auto">
          <div class="panel-header" style="position:sticky;top:0;background:#fff;z-index:1">
            <h3>2026 교육 세션</h3>
            <button class="btn-primary" onclick="Evaluation.openSessionModal()">+ 추가</button>
          </div>
          ${monthGroups.map(g => `
            <div class="month-group">
              <div class="month-group-header">
                <span>${g.label}</span>
                <span class="month-count">${g.sessions.length > 0 ? `${g.sessions.length}개` : ''}</span>
              </div>
              ${g.sessions.length ? g.sessions.map(s => {
                const evals = DB.getSessionEvaluations(s.id);
                const emps = DB.getAssignmentEmployees(s);
                return `<div class="list-item ${this.selectedId === s.id ? 'active' : ''}" onclick="Evaluation.select('${s.id}')">
                  <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-bottom:3px">
                    ${this._getTypes(s).map(t => `<span class="type-badge" style="background:${(this.TYPE_COLORS[t]||'#6b7280')}18;color:${(this.TYPE_COLORS[t]||'#6b7280')}">${this.TYPE_LABELS[t]||t}</span>`).join('')}
                  </div>
                  <div class="list-item-title">${s.name}</div>
                  <div class="list-item-sub">${s.startDate}${s.endDate !== s.startDate ? ` ~ ${s.endDate}` : ''}</div>
                  <div class="list-item-sub">강사: ${s.instructor} · ${evals.length}/${emps.length}명</div>
                </div>`;
              }).join('') : `<div class="month-empty">-</div>`}
            </div>
          `).join('')}
        </div>

        <div class="detail-panel" id="session-detail">
          <div class="empty-state">← 세션을 선택하면<br>평가 현황을 볼 수 있습니다</div>
        </div>
      </div>

      <!-- 세션 추가/수정 모달 -->
      <div class="modal-overlay" id="session-modal" onclick="Evaluation.closeSessionModal(event)">
        <div class="modal modal-lg">
          <div class="modal-header">
            <h3 id="session-modal-title">교육 세션 추가</h3>
            <button class="modal-close" onclick="Evaluation.closeSessionModal()">✕</button>
          </div>
          <form id="session-form" onsubmit="Evaluation.saveSessionForm(event)">
            <input type="hidden" id="sf-id">
            <div class="form-group">
              <label>교육 유형 *</label>
              <select id="sf-type" required onchange="Evaluation.onTypeChange()">
                <option value="academy">끌리메캠퍼스오프라인</option>
                <option value="field">현장교육</option>
                <option value="belt">벨트교육</option>
              </select>
            </div>
            <div class="form-group">
              <label>강사 이름 *</label>
              <input type="text" id="sf-instructor" required placeholder="강사명">
            </div>
            <div class="form-group">
              <label>교육명 *</label>
              <input type="text" id="sf-name" list="edu-name-list" required placeholder="교육명 선택 또는 직접 입력">
              <datalist id="edu-name-list">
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
            <div class="form-row">
              <div class="form-group">
                <label>교육 시작일 *</label>
                <input type="date" id="sf-start" required min="2026-01-01" max="2026-12-31">
              </div>
              <div class="form-group">
                <label>교육 종료일 *</label>
                <input type="date" id="sf-end" required min="2026-01-01" max="2026-12-31">
              </div>
            </div>
            <div class="form-group">
              <label>교육 대상</label>
              <select id="sf-target" onchange="Evaluation.toggleEmpSelect(this.value)">
                <option value="all">전체 직원 (${DB.getEmployees().length}명)</option>
                <option value="individual">직원 개별 선택</option>
              </select>
            </div>
            <div id="eval-emp-select-wrap" style="display:none">
              <div class="emp-select-search-row">
                <input type="text" id="eval-emp-search" placeholder="이름 검색..." oninput="Evaluation.filterEvalEmps(this.value)">
                <span id="eval-emp-selected-count" class="emp-count-badge">0명 선택</span>
              </div>
              <div class="emp-checkbox-list" id="eval-emp-checkbox-list">
                ${this._buildEvalEmpCheckboxes()}
              </div>
            </div>
            <div class="criteria-section">
              <div class="criteria-group">
                <div class="criteria-header">
                  <span>평가 항목</span>
                  <button type="button" class="btn-secondary btn-sm" onclick="Evaluation.addCriterion()">+ 항목 추가</button>
                </div>
                <div id="criteria-list"></div>
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn-danger" id="sf-btn-delete" style="display:none" onclick="Evaluation.deleteSession()">삭제</button>
              <button type="button" class="btn-secondary" onclick="Evaluation.closeSessionModal()">취소</button>
              <button type="submit" class="btn-primary">저장</button>
            </div>
          </form>
        </div>
      </div>

      <!-- 개인 평가 입력 모달 -->
      <div class="modal-overlay" id="eval-modal" onclick="Evaluation.closeEvalModal(event)">
        <div class="modal modal-lg">
          <div class="modal-header">
            <h3 id="eval-modal-title">평가 입력</h3>
            <button class="modal-close" onclick="Evaluation.closeEvalModal()">✕</button>
          </div>
          <div id="eval-modal-body"></div>
        </div>
      </div>
    `;

    if (this.selectedId) this.renderSessionDetail(this.selectedId);
  },

  select(id) {
    this.selectedId = id;
    this.render();
  },

  renderSessionDetail(sessionId) {
    const session = DB.getSessions().find(s => s.id === sessionId);
    if (!session) return;

    const branches = DB.getBranches();
    const employees = DB.getAssignmentEmployees(session);
    const evals = DB.getSessionEvaluations(sessionId);
    const evalMap = {};
    evals.forEach(ev => { evalMap[ev.employeeId] = ev; });

    const criteria = session.criteria || [...(session.theoryCriteria||[]), ...(session.practicalCriteria||[])];
    const totalMax = criteria.reduce((s, c) => s + c.maxScore, 0);

    const grouped = branches.map(b => {
      const emps = employees.filter(e => e.branchId === b.id);
      if (!emps.length) return null;
      return { branch: b, emps };
    }).filter(Boolean);

    const completedCount = employees.filter(e => evalMap[e.id]).length;

    document.getElementById('session-detail').innerHTML = `
      <div class="detail-header">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap">
          ${this._getTypes(session).map(t => `<span class="type-badge" style="background:${(this.TYPE_COLORS[t]||'#6b7280')}18;color:${(this.TYPE_COLORS[t]||'#6b7280')};font-size:12px;padding:3px 10px">${this.TYPE_LABELS[t]||t}</span>`).join('')}
          <h3 style="margin:0">${session.name}</h3>
        </div>
        <div class="detail-meta">
          강사: ${session.instructor} &nbsp;·&nbsp; ${session.startDate} ~ ${session.endDate}
          ${totalMax ? ` &nbsp;·&nbsp; 만점: <strong>${totalMax}점</strong>` : ''}
        </div>
        <div class="detail-meta" style="margin-top:2px">
          평가 완료: <strong>${completedCount}/${employees.length}명</strong>
          ${completedCount > 0 ? ` &nbsp;·&nbsp; 평균 점수: <strong class="green">${this._avgScore(evals, totalMax)}</strong>` : ''}
        </div>
        <div class="detail-actions" style="margin-top:10px">
          <button class="btn-secondary btn-sm" onclick="Evaluation.openSessionModal('${sessionId}')">✏ 수정</button>
          <button class="btn-secondary btn-sm" onclick="Evaluation.exportEvalCSV('${sessionId}')">📥 CSV 내보내기</button>
        </div>
      </div>
      <div class="employee-list">
        ${grouped.length ? grouped.map(g => {
          const done = g.emps.filter(e => evalMap[e.id]).length;
          const rate = g.emps.length ? Math.round(done / g.emps.length * 100) : 0;
          return `<div class="branch-group">
            <div class="branch-group-header">
              ${g.branch.name}
              <span class="badge-rate ${rate >= 80 ? 'green' : rate >= 50 ? 'orange' : 'red'}">${done}/${g.emps.length} 평가완료</span>
            </div>
            ${g.emps.map(e => {
              const ev = evalMap[e.id];
              return `<div class="emp-row">
                <div class="emp-info">
                  <span class="emp-name">${e.name}</span>
                  <span class="emp-role">${e.role}</span>
                  ${e.belt ? `<span class="belt-badge">${e.belt}</span>` : ''}
                </div>
                <div class="emp-status" style="gap:10px">
                  ${ev ? `<span class="score-display">
                    <strong class="${this._scoreClass(ev.totalScore, totalMax)}">${ev.totalScore}점${totalMax ? ` / ${totalMax}점` : ''}</strong>
                  </span>` : ''}
                  <button class="${ev ? 'btn-secondary' : 'btn-primary'} btn-sm" onclick="Evaluation.openEvalModal('${sessionId}', '${e.id}')">
                    ${ev ? '✏ 수정' : '평가 입력'}
                  </button>
                </div>
              </div>`;
            }).join('')}
          </div>`;
        }).join('') : `<div class="empty-state-sm">대상 직원이 없습니다</div>`}
      </div>
    `;
  },

  _avgScore(evals, maxScore) {
    if (!evals.length) return '-';
    const avg = Math.round(evals.reduce((s, ev) => s + ev.totalScore, 0) / evals.length);
    return maxScore ? `${avg}점 (${Math.round(avg / maxScore * 100)}%)` : `${avg}점`;
  },

  _scoreClass(score, maxScore) {
    if (!maxScore) return 'green';
    const pct = score / maxScore * 100;
    return pct >= 80 ? 'green' : pct >= 60 ? 'orange' : 'red';
  },

  _buildEvalEmpCheckboxes() {
    const branches = DB.getBranches();
    const employees = DB.getEmployees();
    return branches.map(b => {
      const emps = employees.filter(e => e.branchId === b.id);
      if (!emps.length) return '';
      return `<div class="emp-branch-group" data-branch="${b.id}">
        <div class="emp-branch-header">
          <label class="checkbox-label" style="font-weight:700;color:#374151">
            <input type="checkbox" class="eval-branch-all-cb" data-branch="${b.id}"
              onchange="Evaluation.toggleEvalBranchAll('${b.id}', this.checked)">
            ${b.name} <span class="emp-branch-count">(${emps.length}명)</span>
          </label>
        </div>
        <div class="emp-branch-members">
          ${emps.map(e => `<label class="checkbox-label emp-eval-cb-label" data-name="${e.name}" data-branch="${b.id}">
            <input type="checkbox" class="eval-emp-cb" name="eval-emp" value="${e.id}" onchange="Evaluation.updateEvalSelCount()">
            <span class="emp-name">${e.name}</span>
            <span class="emp-role" style="font-size:11px">${e.role}</span>
            ${e.belt ? `<span class="belt-badge" style="font-size:10px;padding:1px 6px">${e.belt}</span>` : ''}
          </label>`).join('')}
        </div>
      </div>`;
    }).join('');
  },

  toggleEmpSelect(val) {
    const wrap = document.getElementById('eval-emp-select-wrap');
    wrap.style.display = val === 'individual' ? 'block' : 'none';
    if (val === 'individual') this.updateEvalSelCount();
  },

  toggleEvalBranchAll(branchId, checked) {
    document.querySelectorAll(`.emp-eval-cb-label[data-branch="${branchId}"] .eval-emp-cb`)
      .forEach(cb => { cb.checked = checked; });
    this.updateEvalSelCount();
  },

  filterEvalEmps(query) {
    const q = query.trim().toLowerCase();
    document.querySelectorAll('.emp-eval-cb-label').forEach(label => {
      const name = label.dataset.name.toLowerCase();
      label.style.display = (!q || name.includes(q)) ? '' : 'none';
    });
    document.querySelectorAll('#eval-emp-checkbox-list .emp-branch-group').forEach(grp => {
      const visible = [...grp.querySelectorAll('.emp-eval-cb-label')].some(l => l.style.display !== 'none');
      grp.style.display = visible ? '' : 'none';
    });
  },

  updateEvalSelCount() {
    const count = document.querySelectorAll('.eval-emp-cb:checked').length;
    const el = document.getElementById('eval-emp-selected-count');
    if (el) el.textContent = `${count}명 선택`;
    document.querySelectorAll('#eval-emp-checkbox-list .emp-branch-group').forEach(grp => {
      const branchId = grp.dataset.branch;
      const all = [...grp.querySelectorAll('.eval-emp-cb')];
      const checked = all.filter(c => c.checked);
      const cb = grp.querySelector('.eval-branch-all-cb');
      if (cb) {
        cb.checked = all.length > 0 && checked.length === all.length;
        cb.indeterminate = checked.length > 0 && checked.length < all.length;
      }
    });
  },

  addCriterion(name = '', maxScore = 10) {
    const list = document.getElementById('criteria-list');
    if (!list) return;
    const cid = ++this._criteriaCounter;
    const div = document.createElement('div');
    div.className = 'criteria-row';
    div.dataset.cid = cid;
    div.innerHTML = `
      <input type="text" placeholder="항목명" value="${name}" data-field="name" class="criteria-name-input">
      <div style="display:flex;align-items:center;gap:4px;flex-shrink:0">
        <input type="number" min="1" max="100" value="${maxScore}" data-field="max" class="criteria-max-input">
        <span style="font-size:12px;color:#6b7280">점</span>
        <button type="button" class="btn-danger btn-sm" style="padding:4px 8px" onclick="this.closest('.criteria-row').remove()">✕</button>
      </div>`;
    list.appendChild(div);
  },

  _getCriteria() {
    return [...document.querySelectorAll('#criteria-list .criteria-row')].map(row => ({
      id: DB.genId(),
      name: row.querySelector('[data-field="name"]').value.trim(),
      maxScore: parseInt(row.querySelector('[data-field="max"]').value) || 10
    })).filter(c => c.name);
  },

  openSessionModal(id) {
    document.getElementById('session-form').reset();
    document.getElementById('criteria-list').innerHTML = '';
    document.getElementById('eval-emp-select-wrap').style.display = 'none';
    document.getElementById('sf-btn-delete').style.display = 'none';
    document.querySelectorAll('.eval-emp-cb').forEach(cb => cb.checked = false);
    document.querySelectorAll('.eval-branch-all-cb').forEach(cb => { cb.checked = false; cb.indeterminate = false; });
    this._criteriaCounter = 0;

    if (id) {
      const s = DB.getSessions().find(x => x.id === id);
      document.getElementById('session-modal-title').textContent = '교육 세션 수정';
      document.getElementById('sf-id').value = s.id;
      document.getElementById('sf-type').value = this._getTypes(s)[0] || 'academy';
      document.getElementById('sf-name').value = s.name || '';
      document.getElementById('sf-instructor').value = s.instructor;
      document.getElementById('sf-start').value = s.startDate;
      document.getElementById('sf-end').value = s.endDate;
      document.getElementById('sf-target').value = s.targetType;
      document.getElementById('sf-btn-delete').style.display = 'inline-block';
      if (s.targetType === 'individual') {
        document.getElementById('eval-emp-select-wrap').style.display = 'block';
        (s.targetIds || []).forEach(empId => {
          const cb = document.querySelector(`.eval-emp-cb[value="${empId}"]`);
          if (cb) cb.checked = true;
        });
        this.updateEvalSelCount();
      }
      // 기존 데이터 호환: criteria 또는 theoryCriteria+practicalCriteria
      const allCriteria = s.criteria || [
        ...(s.theoryCriteria || []),
        ...(s.practicalCriteria || [])
      ];
      allCriteria.forEach(c => this.addCriterion(c.name, c.maxScore));
    } else {
      document.getElementById('session-modal-title').textContent = '교육 세션 추가';
      document.getElementById('sf-id').value = '';
      const today = new Date().toISOString().split('T')[0];
      document.getElementById('sf-start').value = today;
      document.getElementById('sf-end').value = today;
      this._loadDefaultCriteria('academy');
    }

    document.getElementById('session-modal').classList.add('active');
  },

  onTypeChange() {
    if (document.getElementById('sf-id').value) return;
    const type = document.getElementById('sf-type').value;
    const existing = document.querySelectorAll('#criteria-list .criteria-row').length;
    if (existing > 0 && !confirm('교육 유형을 변경하면 현재 평가 항목이 초기화됩니다. 계속할까요?')) {
      return;
    }
    document.getElementById('criteria-list').innerHTML = '';
    this._criteriaCounter = 0;
    this._loadDefaultCriteria(type);
  },

  _loadDefaultCriteria(type) {
    const items = this.DEFAULT_CRITERIA[type] || [];
    items.forEach(c => this.addCriterion(c.name, c.maxScore));
  },

  closeSessionModal(e) {
    if (e && e.target !== document.getElementById('session-modal')) return;
    document.getElementById('session-modal').classList.remove('active');
  },

  saveSessionForm(e) {
    e.preventDefault();
    const id = document.getElementById('sf-id').value;
    const types = [document.getElementById('sf-type').value];
    const targetType = document.getElementById('sf-target').value;
    const targetIds = targetType === 'individual'
      ? [...document.querySelectorAll('.eval-emp-cb:checked')].map(cb => cb.value)
      : [];

    const data = {
      id: id || DB.genId(),
      types,
      name: document.getElementById('sf-name').value.trim(),
      instructor: document.getElementById('sf-instructor').value.trim(),
      startDate: document.getElementById('sf-start').value,
      endDate: document.getElementById('sf-end').value,
      targetType,
      targetIds,
      criteria: this._getCriteria(),
      createdDate: id ? undefined : new Date().toISOString().split('T')[0]
    };

    const sessions = DB.getSessions();
    if (id) {
      const idx = sessions.findIndex(s => s.id === id);
      data.createdDate = sessions[idx].createdDate;
      sessions[idx] = data;
    } else {
      sessions.push(data);
    }
    DB.saveSessions(sessions);
    document.getElementById('session-modal').classList.remove('active');
    this.selectedId = data.id;
    this.render();
  },

  deleteSession() {
    const id = document.getElementById('sf-id').value;
    if (!confirm('이 교육 세션을 삭제하시겠습니까?\n모든 평가 기록도 함께 삭제됩니다.')) return;
    DB.saveEvaluations(DB.getEvaluations().filter(ev => ev.sessionId !== id));
    DB.saveSessions(DB.getSessions().filter(s => s.id !== id));
    if (this.selectedId === id) this.selectedId = null;
    document.getElementById('session-modal').classList.remove('active');
    this.render();
  },

  _groupCriteria(criteria) {
    const groups = [];
    const groupMap = {};
    criteria.forEach(c => {
      const match = c.name.match(/^\[(.+?)\]/);
      const cat = match ? match[1] : '기타';
      const displayName = c.name.replace(/^\[.+?\]\s*/, '');
      if (!groupMap[cat]) {
        groupMap[cat] = { category: cat, items: [] };
        groups.push(groupMap[cat]);
      }
      groupMap[cat].items.push({ ...c, displayName });
    });
    return groups;
  },

  openEvalModal(sessionId, employeeId) {
    const session = DB.getSessions().find(s => s.id === sessionId);
    const emp = DB.getEmployees().find(e => e.id === employeeId);
    const branch = DB.getBranches().find(b => b.id === emp.branchId);
    const existing = DB.getSessionEvaluations(sessionId).find(ev => ev.employeeId === employeeId);

    this._currentSession = session;

    const criteria = session.criteria || [...(session.theoryCriteria||[]), ...(session.practicalCriteria||[])];
    const totalMax = criteria.reduce((s, c) => s + c.maxScore, 0);
    const existingScores = existing ? (existing.scores || {
      ...existing.theoryScores, ...existing.practicalScores
    }) : {};
    const initTotal = existing ? existing.totalScore : 0;

    let criteriaHTML = '';
    if (criteria.length) {
      const groups = this._groupCriteria(criteria);
      const hasCategories = groups.some(g => g.category !== '기타') || groups.length > 1;

      if (hasCategories) {
        criteriaHTML = groups.map(g => {
          const catMax = g.items.reduce((s, c) => s + c.maxScore, 0);
          const catInitScore = g.items.reduce((s, c) => s + (existingScores[c.id] ?? 0), 0);
          const catKey = g.category.replace(/\s/g, '_');
          const rows = g.items.map(c => {
            const score = existingScores[c.id] ?? 0;
            return `<div class="eval-criterion-row">
              <span class="eval-criterion-name">${c.displayName}</span>
              <div class="eval-score-input-wrap">
                <input type="number" min="0" max="${c.maxScore}" value="${score}"
                  data-cid="${c.id}" data-cat="${catKey}" class="eval-score-input"
                  oninput="Evaluation.recalcTotals()">
                <span class="eval-max-label">/ ${c.maxScore}점</span>
              </div>
            </div>`;
          }).join('');
          return `<div class="eval-category-block">
            <div class="eval-category-header">
              <span class="eval-category-name">${g.category}</span>
              <span class="eval-category-score" id="cat-score-${catKey}">${catInitScore} / ${catMax}점</span>
            </div>
            ${rows}
          </div>`;
        }).join('');
      } else {
        criteriaHTML = criteria.map(c => {
          const score = existingScores[c.id] ?? 0;
          return `<div class="eval-criterion-row">
            <span class="eval-criterion-name">${c.name}</span>
            <div class="eval-score-input-wrap">
              <input type="number" min="0" max="${c.maxScore}" value="${score}"
                data-cid="${c.id}" class="eval-score-input"
                oninput="Evaluation.recalcTotals()">
              <span class="eval-max-label">/ ${c.maxScore}점</span>
            </div>
          </div>`;
        }).join('');
      }
    }

    document.getElementById('eval-modal-title').textContent = `평가 입력 — ${emp.name}`;
    document.getElementById('eval-modal-body').innerHTML = `
      <input type="hidden" id="em-session-id" value="${sessionId}">
      <input type="hidden" id="em-emp-id" value="${employeeId}">
      <input type="hidden" id="em-eval-id" value="${existing ? existing.id : ''}">

      <div class="eval-info-row">
        <span>${branch ? branch.name : ''}</span>
        <span>${emp.role}</span>
        ${emp.belt ? `<span class="belt-badge">${emp.belt}</span>` : ''}
      </div>

      ${criteria.length ? `
        <div class="eval-section">
          <div class="eval-section-header">
            <span>평가 항목</span>
            <span id="grand-total-display" class="eval-total-display">${initTotal} / ${totalMax}점</span>
          </div>
          ${criteriaHTML}
        </div>
      ` : `
        <div class="form-group">
          <label>점수</label>
          <input type="number" min="0" max="100" id="em-direct-score" value="${initTotal}"
            class="eval-score-input" style="width:100%" oninput="Evaluation.recalcTotals()">
        </div>
        <div class="eval-total-row">
          <span>총점</span>
          <span id="grand-total-display" class="eval-grand-total">${initTotal}점</span>
        </div>
      `}

      <div class="form-group" style="margin-top:16px">
        <label>강사 피드백 / 코멘트</label>
        <textarea id="em-feedback" rows="4" placeholder="개인별 강점, 보완점, 현장 적용 시 주의사항 등을 입력하세요...">${existing ? (existing.feedback || '') : ''}</textarea>
      </div>

      <div class="modal-actions">
        ${existing ? `<button type="button" class="btn-danger" onclick="Evaluation.deleteEval()">삭제</button>` : ''}
        <button type="button" class="btn-secondary" onclick="Evaluation.closeEvalModal()">취소</button>
        <button type="button" class="btn-primary" onclick="Evaluation.saveEval()">저장</button>
      </div>
    `;

    document.getElementById('eval-modal').classList.add('active');
  },

  recalcTotals() {
    const session = this._currentSession;
    if (!session) return;

    const criteria = session.criteria || [...(session.theoryCriteria||[]), ...(session.practicalCriteria||[])];
    const totalMax = criteria.reduce((s, c) => s + c.maxScore, 0);

    // 카테고리별 소계 집계
    const catScores = {};
    const catMaxes = {};

    let total = 0;
    document.querySelectorAll('.eval-score-input[data-cid]').forEach(input => {
      const c = criteria.find(x => x.id === input.dataset.cid);
      const max = c ? c.maxScore : 100;
      const val = Math.min(Math.max(parseInt(input.value) || 0, 0), max);
      input.value = val;
      total += val;

      const cat = input.dataset.cat;
      if (cat) {
        catScores[cat] = (catScores[cat] || 0) + val;
        catMaxes[cat] = (catMaxes[cat] || 0) + max;
      }
    });

    // 카테고리 소계 업데이트
    Object.keys(catScores).forEach(cat => {
      const el = document.getElementById(`cat-score-${cat}`);
      if (el) el.textContent = `${catScores[cat]} / ${catMaxes[cat]}점`;
    });

    const directScore = document.getElementById('em-direct-score');
    if (directScore) total = parseInt(directScore.value) || 0;

    const gd = document.getElementById('grand-total-display');
    if (gd) gd.textContent = `${total} / ${totalMax}점`;
  },

  closeEvalModal(e) {
    if (e && e.target !== document.getElementById('eval-modal')) return;
    document.getElementById('eval-modal').classList.remove('active');
  },

  saveEval() {
    const sessionId = document.getElementById('em-session-id').value;
    const employeeId = document.getElementById('em-emp-id').value;
    const evalId = document.getElementById('em-eval-id').value;
    const session = DB.getSessions().find(s => s.id === sessionId);

    const scores = {};
    let total = 0;

    document.querySelectorAll('.eval-score-input[data-cid]').forEach(input => {
      const val = parseInt(input.value) || 0;
      scores[input.dataset.cid] = val;
      total += val;
    });

    const directScore = document.getElementById('em-direct-score');
    if (directScore) total = parseInt(directScore.value) || 0;

    const data = {
      id: evalId || DB.genId(),
      sessionId,
      employeeId,
      scores,
      totalScore: total,
      feedback: document.getElementById('em-feedback').value.trim(),
      evaluatedDate: new Date().toISOString().split('T')[0]
    };

    const evals = DB.getEvaluations();
    if (evalId) {
      const idx = evals.findIndex(ev => ev.id === evalId);
      evals[idx] = data;
    } else {
      evals.push(data);
    }
    DB.saveEvaluations(evals);
    document.getElementById('eval-modal').classList.remove('active');
    this.renderSessionDetail(sessionId);
  },

  deleteEval() {
    const evalId = document.getElementById('em-eval-id').value;
    const sessionId = document.getElementById('em-session-id').value;
    if (!confirm('이 평가 기록을 삭제하시겠습니까?')) return;
    DB.saveEvaluations(DB.getEvaluations().filter(ev => ev.id !== evalId));
    document.getElementById('eval-modal').classList.remove('active');
    this.renderSessionDetail(sessionId);
  },

  exportEvalCSV(sessionId) {
    const session = DB.getSessions().find(s => s.id === sessionId);
    const employees = DB.getAssignmentEmployees(session);
    const branches = DB.getBranches();
    const evals = DB.getSessionEvaluations(sessionId);
    const evalMap = {};
    evals.forEach(ev => { evalMap[ev.employeeId] = ev; });

    const criteria = session.criteria || [...(session.theoryCriteria||[]), ...(session.practicalCriteria||[])];
    const totalMax = criteria.reduce((s, c) => s + c.maxScore, 0);

    const headers = ['지점명', '이름', '직책', '벨트'];
    criteria.forEach(c => headers.push(`${c.name}(${c.maxScore}점)`));
    headers.push(`총점(${totalMax}점)`, '강사피드백', '평가일');

    const rows = [headers];
    employees.forEach(e => {
      const branch = branches.find(b => b.id === e.branchId);
      const ev = evalMap[e.id];
      const evScores = ev ? (ev.scores || { ...ev.theoryScores, ...ev.practicalScores }) : {};
      const row = [branch ? branch.name : '', e.name, e.role, e.belt || ''];
      criteria.forEach(c => row.push(ev ? (evScores[c.id] ?? '') : ''));
      row.push(ev ? ev.totalScore : '', ev ? ev.feedback : '', ev ? ev.evaluatedDate : '');
      rows.push(row);
    });

    const csv = '﻿' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${session.name}_평가결과.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
};
