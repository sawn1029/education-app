const Dashboard = {
  render() {
    const assignments = DB.getAssignments();
    const branches = DB.getBranches();
    const employees = DB.getEmployees();
    const sessions = DB.getSessions();
    const allEvals = DB.getEvaluations();
    const today = new Date().toISOString().split('T')[0];

    const totalEmployees = employees.length;

    // 과제 제출률
    let totalSubmitted = 0, totalPossible = 0;
    assignments.forEach(a => {
      const emps = DB.getAssignmentEmployees(a);
      const submissions = DB.getSubmissions();
      totalPossible += emps.length;
      totalSubmitted += emps.filter(e => {
        const s = submissions[`${a.id}_${e.id}`];
        return s && (s.status === 'submitted' || s.status === 'late');
      }).length;
    });
    const overallRate = totalPossible ? Math.round((totalSubmitted / totalPossible) * 100) : 0;

    // 교육 평가 완료율
    let totalEvalPossible = 0;
    sessions.forEach(s => {
      totalEvalPossible += DB.getAssignmentEmployees(s).length;
    });
    const evalRate = totalEvalPossible ? Math.round((allEvals.length / totalEvalPossible) * 100) : 0;

    // 마감 임박 과제
    const upcoming = assignments.filter(a => {
      const diff = (new Date(a.dueDate) - new Date(today)) / (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= 3;
    });

    // 최근 교육 세션 (최신 5개)
    const recentSessions = [...sessions]
      .sort((a, b) => b.startDate.localeCompare(a.startDate))
      .slice(0, 5);

    document.getElementById('content').innerHTML = `
      <div class="summary-cards summary-cards-5">
        <div class="card">
          <div class="card-value">${totalEmployees}명</div>
          <div class="card-label">전체 직원</div>
        </div>
        <div class="card">
          <div class="card-value">${sessions.length}개</div>
          <div class="card-label">교육 세션</div>
        </div>
        <div class="card">
          <div class="card-value ${evalRate >= 80 ? 'green' : evalRate >= 50 ? 'orange' : ''}">${evalRate}%</div>
          <div class="card-label">평가 완료율</div>
        </div>
        <div class="card">
          <div class="card-value">${assignments.length}개</div>
          <div class="card-label">전체 과제</div>
        </div>
        <div class="card">
          <div class="card-value ${overallRate >= 80 ? 'green' : overallRate >= 50 ? 'orange' : ''}">${overallRate}%</div>
          <div class="card-label">과제 제출률</div>
        </div>
      </div>

      ${upcoming.length ? `
        <div class="section-box alert-box">
          <h3>⏰ 마감 임박 과제 (3일 이내)</h3>
          ${upcoming.map(a => {
            const diff = Math.round((new Date(a.dueDate) - new Date(today)) / (1000 * 60 * 60 * 24));
            const rate = DB.calcSubmissionRate(a);
            return `<div class="alert-item">
              <span class="alert-title">${a.title}</span>
              <span class="alert-due">${a.dueDate} (${diff === 0 ? '오늘 마감' : `D-${diff}`})</span>
              <span class="badge-rate ${rate >= 80 ? 'green' : rate >= 50 ? 'orange' : 'red'}">${rate}%</span>
            </div>`;
          }).join('')}
        </div>
      ` : ''}

      ${recentSessions.length ? `
        <div class="section-box">
          <h3>교육 세션 평가 현황</h3>
          ${recentSessions.map(s => {
            const emps = DB.getAssignmentEmployees(s);
            const evals = DB.getSessionEvaluations(s.id);
            const rate = emps.length ? Math.round(evals.length / emps.length * 100) : 0;
            const allCriteria = s.criteria || [...(s.theoryCriteria||[]), ...(s.practicalCriteria||[])];
            const totalMax = allCriteria.reduce((sum, c) => sum + c.maxScore, 0);
            const avgScore = evals.length && totalMax
              ? Math.round(evals.reduce((sum, ev) => sum + ev.totalScore, 0) / evals.length)
              : null;
            const typeColors = { academy: '#7c3aed', field: '#0891b2', belt: '#c9549a', whiteBelt: '#6b7280', yellowBelt: '#d97706', purpleBelt: '#7c3aed', blueBelt: '#2563eb', redBelt: '#dc2626', blackBelt: '#1f2937' };
            const typeLabels = { academy: '끌리메캠퍼스오프라인', field: '현장교육', belt: '벨트교육', whiteBelt: '화이트벨트교육', yellowBelt: '옐로우벨트교육', purpleBelt: '퍼플벨트교육', blueBelt: '블루벨트교육', redBelt: '레드벨트교육', blackBelt: '블랙벨트교육' };
            const sessionTypes = s.types || (s.type ? [s.type] : []);
            const firstColor = sessionTypes.length ? (typeColors[sessionTypes[0]] || '#6b7280') : '#6b7280';
            return `<div class="progress-row">
              <div class="progress-info">
                <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-bottom:3px">
                  ${sessionTypes.map(t => `<span class="type-badge" style="background:${(typeColors[t]||'#6b7280')}18;color:${(typeColors[t]||'#6b7280')};font-size:11px;padding:1px 7px">${typeLabels[t]||t}</span>`).join('')}
                  <span class="progress-title" style="font-size:13px">${s.name}</span>
                </div>
                <span class="progress-sub">${s.startDate} · 강사 ${s.instructor} · ${evals.length}/${emps.length}명${avgScore !== null ? ` · 평균 ${avgScore}점` : ''}</span>
              </div>
              <div class="progress-bar-wrap">
                <div class="progress-bar" style="width:${rate}%;background:${firstColor}"></div>
              </div>
              <span class="progress-pct ${rate >= 80 ? 'green' : rate >= 50 ? 'orange' : 'red'}">${rate}%</span>
            </div>`;
          }).join('')}
        </div>
      ` : `<div class="section-box"><div class="empty-state" style="padding:30px">교육 세션이 없습니다.<br>교육 평가 탭에서 세션을 추가하세요.</div></div>`}

      ${assignments.length ? `
        <div class="section-box">
          <h3>과제별 제출 현황</h3>
          ${[...assignments].sort((a, b) => b.dueDate < a.dueDate ? -1 : 1).map(a => {
            const rate = DB.calcSubmissionRate(a);
            const emps = DB.getAssignmentEmployees(a);
            const submissions = DB.getSubmissions();
            const submitted = emps.filter(e => {
              const s = submissions[`${a.id}_${e.id}`];
              return s && (s.status === 'submitted' || s.status === 'late');
            }).length;
            const isOverdue = a.dueDate < today;
            return `<div class="progress-row">
              <div class="progress-info">
                <span class="progress-title">${a.title}</span>
                <span class="progress-sub ${isOverdue ? 'overdue' : ''}">${a.dueDate}${isOverdue ? ' (마감)' : ''} · ${submitted}/${emps.length}명</span>
              </div>
              <div class="progress-bar-wrap">
                <div class="progress-bar" style="width:${rate}%"></div>
              </div>
              <span class="progress-pct ${rate >= 80 ? 'green' : rate >= 50 ? 'orange' : 'red'}">${rate}%</span>
            </div>`;
          }).join('')}
        </div>
      ` : ''}

      ${branches.length ? `
        <div class="section-box">
          <h3>지점별 현황</h3>
          <table class="branch-table">
            <thead>
              <tr>
                <th>지점명</th>
                <th>직원 수</th>
                <th>과제 제출률</th>
                <th>평가 완료율</th>
              </tr>
            </thead>
            <tbody>
              ${branches.map(b => {
                // 과제 제출률
                const assignRates = assignments.map(a => DB.calcBranchRate(b.id, a)).filter(r => r !== null);
                const avgAssignRate = assignRates.length
                  ? Math.round(assignRates.reduce((s, r) => s + r.rate, 0) / assignRates.length)
                  : 0;

                // 평가 완료율
                let evalDone = 0, evalTotal = 0;
                sessions.forEach(s => {
                  const emps = DB.getAssignmentEmployees(s).filter(e => e.branchId === b.id);
                  const sessionEvals = DB.getSessionEvaluations(s.id);
                  evalTotal += emps.length;
                  evalDone += emps.filter(e => sessionEvals.find(ev => ev.employeeId === e.id)).length;
                });
                const evalBranchRate = evalTotal ? Math.round(evalDone / evalTotal * 100) : 0;
                const empCount = employees.filter(e => e.branchId === b.id).length;

                return `<tr>
                  <td><strong>${b.name}</strong></td>
                  <td>${empCount}명</td>
                  <td>
                    <div style="display:flex;align-items:center;gap:8px">
                      <div class="mini-bar-wrap"><div class="mini-bar ${avgAssignRate >= 80 ? 'green' : avgAssignRate >= 50 ? 'orange' : 'red'}" style="width:${avgAssignRate}%"></div></div>
                      <span class="badge-rate ${avgAssignRate >= 80 ? 'green' : avgAssignRate >= 50 ? 'orange' : 'red'}">${avgAssignRate}%</span>
                    </div>
                  </td>
                  <td>
                    <div style="display:flex;align-items:center;gap:8px">
                      <div class="mini-bar-wrap"><div class="mini-bar ${evalBranchRate >= 80 ? 'green' : evalBranchRate >= 50 ? 'orange' : 'red'}" style="width:${evalBranchRate}%"></div></div>
                      <span class="badge-rate ${evalBranchRate >= 80 ? 'green' : evalBranchRate >= 50 ? 'orange' : 'red'}">${evalBranchRate}%</span>
                    </div>
                  </td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}
    `;
  }
};
