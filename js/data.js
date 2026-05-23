const DB = {
  KEYS: {
    BRANCHES: 'edu_branches',
    EMPLOYEES: 'edu_employees',
    ASSIGNMENTS: 'edu_assignments',
    SUBMISSIONS: 'edu_submissions',
    EDU_SESSIONS: 'edu_sessions',
    EVALUATIONS: 'edu_evaluations',
    DATA_VER: 'edu_data_ver'
  },

  DATA_VERSION: 'v2-real',

  load(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  },

  save(key, data) {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) { console.error('저장 실패:', e); }
  },

  genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2); },

  getBranches() { return this.load(this.KEYS.BRANCHES) || []; },
  saveBranches(d) { this.save(this.KEYS.BRANCHES, d); },

  getEmployees() { return this.load(this.KEYS.EMPLOYEES) || []; },
  saveEmployees(d) { this.save(this.KEYS.EMPLOYEES, d); },

  getAssignments() { return this.load(this.KEYS.ASSIGNMENTS) || []; },
  saveAssignments(d) { this.save(this.KEYS.ASSIGNMENTS, d); },

  getSubmissions() { return this.load(this.KEYS.SUBMISSIONS) || {}; },
  saveSubmissions(d) { this.save(this.KEYS.SUBMISSIONS, d); },

  getSessions() { return this.load(this.KEYS.EDU_SESSIONS) || []; },
  saveSessions(d) { this.save(this.KEYS.EDU_SESSIONS, d); },

  getEvaluations() { return this.load(this.KEYS.EVALUATIONS) || []; },
  saveEvaluations(d) { this.save(this.KEYS.EVALUATIONS, d); },

  getSessionEvaluations(sessionId) {
    return this.getEvaluations().filter(e => e.sessionId === sessionId);
  },

  getAssignmentEmployees(assignment) {
    const employees = this.getEmployees();
    if (assignment.targetType === 'all') return employees;
    if (assignment.targetType === 'individual') return employees.filter(e => assignment.targetIds.includes(e.id));
    return employees.filter(e => assignment.targetIds.includes(e.branchId));
  },

  getSubmission(assignmentId, employeeId) {
    const submissions = this.getSubmissions();
    return submissions[`${assignmentId}_${employeeId}`] || { status: 'pending' };
  },

  setSubmission(assignmentId, employeeId, status) {
    const submissions = this.getSubmissions();
    const key = `${assignmentId}_${employeeId}`;
    const today = new Date().toISOString().split('T')[0];
    if (status === 'pending') {
      delete submissions[key];
    } else {
      submissions[key] = { status, submittedDate: today };
    }
    this.saveSubmissions(submissions);
  },

  calcSubmissionRate(assignment) {
    const employees = this.getAssignmentEmployees(assignment);
    if (!employees.length) return 0;
    const submissions = this.getSubmissions();
    const submitted = employees.filter(e => {
      const s = submissions[`${assignment.id}_${e.id}`];
      return s && (s.status === 'submitted' || s.status === 'late');
    }).length;
    return Math.round((submitted / employees.length) * 100);
  },

  calcBranchRate(branchId, assignment) {
    const employees = this.getEmployees().filter(e => e.branchId === branchId);
    const targetEmps = this.getAssignmentEmployees(assignment);
    const branchEmps = employees.filter(e => targetEmps.find(t => t.id === e.id));
    if (!branchEmps.length) return null;
    const submissions = this.getSubmissions();
    const submitted = branchEmps.filter(e => {
      const s = submissions[`${assignment.id}_${e.id}`];
      return s && (s.status === 'submitted' || s.status === 'late');
    }).length;
    return { submitted, total: branchEmps.length, rate: Math.round((submitted / branchEmps.length) * 100) };
  },

  REAL_BRANCHES: [{"id":"EfnXXajUrf0e","name":"신사점"},{"id":"4zCgIFP3oN-F","name":"강남사옥점"},{"id":"YwGV-sLXnfmU","name":"강남구청점"},{"id":"YFKSxi2x_vUv","name":"삼성점"},{"id":"wY6y04zpzJEA","name":"선릉점"},{"id":"whHo9i7sD6YV","name":"중앙대점"},{"id":"cKLP1e-Au0j7","name":"홍대점"},{"id":"9xWLWEkcD-xP","name":"목동점"},{"id":"CwEBqKAbKM0o","name":"수원점"},{"id":"Ve40bj-obeoP","name":"판교점"},{"id":"pUgSbWsGjZ4L","name":"부천점"},{"id":"SXY7UZfOUva5","name":"대전시청점"},{"id":"cOSTfH5HT89u","name":"대전관저점"},{"id":"BaAb6uxad8u1","name":"광주점"},{"id":"cxGzGihXzGX2","name":"목포점"},{"id":"q7WKu-P3R88H","name":"대구점"},{"id":"Z3iyoOnNKupp","name":"부산서면점"},{"id":"SZtcru8zXzbg","name":"부산센텀점"},{"id":"2m-NGz6Nhx4u","name":"창원점"},{"id":"h7nzpEsW3Ygs","name":"성수점"}],

  REAL_EMPLOYEES: [{"id":"tSjeaOyri7tK","name":"전혜원","role":"뷰티매니저","belt":"실버","phone":"010-8103-0650","branchId":"EfnXXajUrf0e"},{"id":"K1HNRH_MPLv4","name":"김효은","role":"뷰티스트","belt":"블루","phone":"010-4176-5587","branchId":"EfnXXajUrf0e"},{"id":"mlfaeltoHJmA","name":"조향화","role":"뷰티스트","belt":"옐로우","phone":"010-3364-4541","branchId":"EfnXXajUrf0e"},{"id":"_Efz_7vN2jT1","name":"박세영","role":"뷰티스트","belt":"블루","phone":"010-7704-9391","branchId":"EfnXXajUrf0e"},{"id":"4mkarLXxeUbn","name":"기영원","role":"뷰티스트","belt":"블랙","phone":"010-6555-7920","branchId":"EfnXXajUrf0e"},{"id":"odCOVivr-Odu","name":"강은채","role":"뷰티스트","belt":"화이트","phone":"010-4665-2422","branchId":"EfnXXajUrf0e"},{"id":"YYAJmENJ4o7T","name":"박예진c","role":"뷰티스트","belt":"화이트","phone":"010-6610-5143","branchId":"EfnXXajUrf0e"},{"id":"FwG0VBB-tWo0","name":"김영은","role":"뷰티매니저","belt":"레드","phone":"010-2026-3522","branchId":"EfnXXajUrf0e"},{"id":"tQz3j-Pzmba2","name":"이동주","role":"뷰티스트","belt":"옐로우","phone":"010-3677-0321","branchId":"4zCgIFP3oN-F"},{"id":"Dc5p1lRjh6bA","name":"김나림","role":"뷰티스트","belt":"레드","phone":"010-8475-7030","branchId":"4zCgIFP3oN-F"},{"id":"S8VWNE_93Bnw","name":"이예림","role":"뷰티스트","belt":"블랙","phone":"010-3977-9403","branchId":"YwGV-sLXnfmU"},{"id":"5lUeA5uY8ICZ","name":"김나영a","role":"뷰티스트","belt":"블랙","phone":"010-4466-9638","branchId":"YwGV-sLXnfmU"},{"id":"xlfrkbv4EMzN","name":"이하은","role":"뷰티스트","belt":"레드","phone":"010-4820-9753","branchId":"YwGV-sLXnfmU"},{"id":"4A7JmyJNobzk","name":"민영경","role":"뷰티매니저","belt":"블루","phone":"010-9318-3528","branchId":"YwGV-sLXnfmU"},{"id":"TqtF1moJkaGv","name":"박예은","role":"뷰티스트","belt":"레드","phone":"010-6209-7796","branchId":"YwGV-sLXnfmU"},{"id":"Pr3i6NkCgxnf","name":"김채은a","role":"뷰티스트","belt":"퍼플","phone":"010-8808-5143","branchId":"YwGV-sLXnfmU"},{"id":"laHKuuib3esx","name":"김아란","role":"뷰티스트","belt":"골드","phone":"010-4820-2145","branchId":"YFKSxi2x_vUv"},{"id":"FWP2mKbMFGgH","name":"남예원","role":"뷰티스트","belt":"블랙","phone":"010-9792-7935","branchId":"YFKSxi2x_vUv"},{"id":"gzdvCNij7-7S","name":"최이슬","role":"뷰티매니저","belt":"레드","phone":"010-4917-7782","branchId":"YFKSxi2x_vUv"},{"id":"sh9TlRE5NAvo","name":"박수현","role":"뷰티스트","belt":"블루","phone":"010-8521-4027","branchId":"YFKSxi2x_vUv"},{"id":"uJ8G-dMbyLHv","name":"정혜연","role":"뷰티스트","belt":"퍼플","phone":"010-5397-0214","branchId":"YFKSxi2x_vUv"},{"id":"w76bSZG_NYP2","name":"윤혜미","role":"뷰티스트","belt":"옐로우","phone":"010-7522-0609","branchId":"YFKSxi2x_vUv"},{"id":"Uq4iIRUoVDYr","name":"이주현","role":"뷰티스트","belt":"화이트","phone":"010-7303-9441","branchId":"YFKSxi2x_vUv"},{"id":"VGDUatcu227g","name":"김보경","role":"뷰티매니저","belt":"화이트","phone":"010-6477-9360","branchId":"YFKSxi2x_vUv"},{"id":"X-9yBGFJs2ET","name":"모은혜","role":"뷰티스트","belt":"블랙","phone":"010-8517-2775","branchId":"YFKSxi2x_vUv"},{"id":"Jgq2rW3mJL7e","name":"명가진","role":"뷰티스트","belt":"화이트","phone":"010-3239-5829","branchId":"YFKSxi2x_vUv"},{"id":"6pSY2_eQ4Gk6","name":"박지효","role":"뷰티스트","belt":"실버","phone":"010-2782-2538","branchId":"wY6y04zpzJEA"},{"id":"PupcZ2z3swfk","name":"안미현","role":"뷰티스트","belt":"실버","phone":"010-9395-6614","branchId":"wY6y04zpzJEA"},{"id":"qz7M1l8aoNCb","name":"이유정","role":"뷰티스트","belt":"실버","phone":"010-8731-3584","branchId":"wY6y04zpzJEA"},{"id":"eImO-zKNmmlt","name":"이은지b","role":"뷰티스트","belt":"레드","phone":"010-8731-9765","branchId":"wY6y04zpzJEA"},{"id":"PanM-UyxReo6","name":"한나희","role":"뷰티스트","belt":"퍼플","phone":"010-9275-7286","branchId":"wY6y04zpzJEA"},{"id":"XP5VfsrAu8Gx","name":"이다빈","role":"뷰티스트","belt":"옐로우","phone":"010-6609-3683","branchId":"wY6y04zpzJEA"},{"id":"Mf4v-ix-fJo8","name":"고한희","role":"뷰티스트","belt":"화이트","phone":"010-7722-2731","branchId":"wY6y04zpzJEA"},{"id":"KGAazn35rE6c","name":"홍수진","role":"뷰티스트","belt":"골드","phone":"010-5046-6950","branchId":"whHo9i7sD6YV"},{"id":"a25pcvmcfAs1","name":"장수진","role":"뷰티스트","belt":"블랙","phone":"010-9808-8001","branchId":"whHo9i7sD6YV"},{"id":"GPmGOwqpQ1LI","name":"이채은","role":"뷰티스트","belt":"레드","phone":"010-9126-8979","branchId":"whHo9i7sD6YV"},{"id":"Rso-hZ0yPc_8","name":"이현주","role":"뷰티스트","belt":"레드","phone":"010-9418-6081","branchId":"cKLP1e-Au0j7"},{"id":"JRkUteYaNGcO","name":"함다솔","role":"뷰티스트","belt":"레드","phone":"010-9838-1671","branchId":"cKLP1e-Au0j7"},{"id":"QbLVcy_Q6bFs","name":"임수아","role":"뷰티매니저","belt":"레드","phone":"010-3102-6645","branchId":"cKLP1e-Au0j7"},{"id":"ubipYCrdFRqK","name":"안숙영","role":"뷰티스트","belt":"퍼플","phone":"010-5919-3418","branchId":"cKLP1e-Au0j7"},{"id":"8amzcqO3jMAJ","name":"이예원","role":"뷰티스트","belt":"옐로우","phone":"010-3248-0930","branchId":"cKLP1e-Au0j7"},{"id":"hTV1SQKdez9h","name":"정현정","role":"뷰티스트","belt":"옐로우","phone":"010-8387-7823","branchId":"cKLP1e-Au0j7"},{"id":"iGdyNZhfSLqT","name":"강은혜","role":"뷰티스트","belt":"화이트","phone":"010-2675-8520","branchId":"cKLP1e-Au0j7"},{"id":"hZff0nM2z4ht","name":"로라","role":"뷰티매니저","belt":"화이트","phone":"010-7715-9210","branchId":"cKLP1e-Au0j7"},{"id":"_8PABeGI4tpw","name":"김지원a","role":"뷰티스트","belt":"골드","phone":"010-4842-3813","branchId":"9xWLWEkcD-xP"},{"id":"jn3qCy2dw3qh","name":"이동은","role":"뷰티스트","belt":"블루","phone":"010-9249-0470","branchId":"9xWLWEkcD-xP"},{"id":"gzHBUX2fazVu","name":"최도희","role":"뷰티스트","belt":"옐로우","phone":"010-5913-7725","branchId":"9xWLWEkcD-xP"},{"id":"VR4Ly259BR_W","name":"김우림","role":"뷰티스트","belt":"퍼플","phone":"010-3884-8942","branchId":"9xWLWEkcD-xP"},{"id":"5yK7hwqH5gLh","name":"박수연","role":"뷰티스트","belt":"블루","phone":"010-4062-9233","branchId":"9xWLWEkcD-xP"},{"id":"w5jcpF0RdlFB","name":"오은빈","role":"뷰티스트","belt":"화이트","phone":"010-8880-5399","branchId":"9xWLWEkcD-xP"},{"id":"XfXdshi5Jqxo","name":"정소이","role":"뷰티스트","belt":"골드","phone":"010-6231-6687","branchId":"CwEBqKAbKM0o"},{"id":"drwvUTKZkPDY","name":"이은지a","role":"뷰티스트","belt":"블랙","phone":"010-8113-9447","branchId":"CwEBqKAbKM0o"},{"id":"TaMUpjFnEJfj","name":"김희영","role":"뷰티스트","belt":"블루","phone":"010-6778-7271","branchId":"CwEBqKAbKM0o"},{"id":"JblCIFmbwRZ7","name":"윤수영","role":"뷰티스트","belt":"옐로우","phone":"010-4549-4685","branchId":"CwEBqKAbKM0o"},{"id":"vLBDvAArCEik","name":"노진주","role":"뷰티스트","belt":"실버","phone":"010-5528-3889","branchId":"Ve40bj-obeoP"},{"id":"ITgHKXCVFTjk","name":"이혜지","role":"뷰티스트","belt":"골드","phone":"010-5196-0691","branchId":"Ve40bj-obeoP"},{"id":"QJefgK_Hvd-W","name":"정지원","role":"뷰티스트","belt":"레드","phone":"010-3078-4985","branchId":"Ve40bj-obeoP"},{"id":"aN00Mko0yBnV","name":"조성희","role":"뷰티스트","belt":"퍼플","phone":"010-2610-0754","branchId":"Ve40bj-obeoP"},{"id":"-O5PSlZPeMcQ","name":"이은지c","role":"뷰티스트","belt":"화이트","phone":"010-2603-8083","branchId":"Ve40bj-obeoP"},{"id":"UlwBy8toz-Jc","name":"이현정","role":"뷰티스트","belt":"화이트","phone":"010-8816-5029","branchId":"Ve40bj-obeoP"},{"id":"6idwZ34RhgE9","name":"이유주","role":"뷰티스트","belt":"골드","phone":"010-6334-0210","branchId":"pUgSbWsGjZ4L"},{"id":"6-trA3zAOwW8","name":"조슬빈","role":"뷰티스트","belt":"블루","phone":"010-8441-5669","branchId":"pUgSbWsGjZ4L"},{"id":"M1SlIlb6BjXE","name":"권미소","role":"뷰티스트","belt":"블루","phone":"010-8344-4992","branchId":"pUgSbWsGjZ4L"},{"id":"mGzTUpACjzUy","name":"이가은","role":"뷰티스트","belt":"화이트","phone":"1056089409","branchId":"pUgSbWsGjZ4L"},{"id":"k3W-C5kwMlLc","name":"강효림","role":"뷰티스트","belt":"화이트","phone":"010-8456-3290","branchId":"pUgSbWsGjZ4L"},{"id":"Qe9Q7xw-2MVB","name":"이예은a","role":"뷰티스트","belt":"실버","phone":"010-9781-0270","branchId":"SXY7UZfOUva5"},{"id":"phLIChJqyti5","name":"이수경","role":"뷰티매니저","belt":"레드","phone":"010-3885-4840","branchId":"SXY7UZfOUva5"},{"id":"RJm_hF3zpuHW","name":"고아라","role":"뷰티스트","belt":"레드","phone":"010-6671-1452","branchId":"SXY7UZfOUva5"},{"id":"kpYwCwFufFyA","name":"서예린","role":"뷰티스트","belt":"퍼플","phone":"010-8397-1885","branchId":"SXY7UZfOUva5"},{"id":"8iLlKtHnJddx","name":"홍유정","role":"뷰티스트","belt":"옐로우","phone":"010-2815-3778","branchId":"SXY7UZfOUva5"},{"id":"IUIlbQmkLs0t","name":"문다희","role":"뷰티매니저","belt":"옐로우","phone":"010-3452-8778","branchId":"SXY7UZfOUva5"},{"id":"edaI10gxrhan","name":"김효주","role":"뷰티스트","belt":"옐로우","phone":"010-8182-6801","branchId":"SXY7UZfOUva5"},{"id":"kc-V5f8Eix0G","name":"이하나","role":"뷰티스트","belt":"옐로우","phone":"010-7548-2512","branchId":"SXY7UZfOUva5"},{"id":"4ExbihiS2fw8","name":"이시은","role":"뷰티스트","belt":"골드","phone":"010-3352-5632","branchId":"cOSTfH5HT89u"},{"id":"3kI76CLQP8sq","name":"이은경","role":"뷰티매니저","belt":"블랙","phone":"010-3884-4840","branchId":"cOSTfH5HT89u"},{"id":"XR7eQl_nRwG4","name":"최비주","role":"뷰티스트","belt":"퍼플","phone":"010-2269-6833","branchId":"cOSTfH5HT89u"},{"id":"jWWsVRixfVwZ","name":"김지영","role":"뷰티스트","belt":"옐로우","phone":"010-2928-6573","branchId":"cOSTfH5HT89u"},{"id":"4QMZnlr1NIMY","name":"김정연","role":"뷰티스트","belt":"옐로우","phone":"010-5036-9713","branchId":"cOSTfH5HT89u"},{"id":"3548CzSRXfok","name":"김미주","role":"뷰티스트","belt":"화이트","phone":"010-2913-6275","branchId":"cOSTfH5HT89u"},{"id":"bTlPTG0gNTcF","name":"정서연","role":"뷰티스트","belt":"퍼플","phone":"010-6540-1475","branchId":"BaAb6uxad8u1"},{"id":"Ge7JhGkZEr27","name":"윤은채","role":"뷰티스트","belt":"옐로우","phone":"010-9102-1927","branchId":"BaAb6uxad8u1"},{"id":"xcKKe9kNg4zr","name":"강은희","role":"뷰티스트","belt":"옐로우","phone":"010-6419-7854","branchId":"BaAb6uxad8u1"},{"id":"fcnSxF73qFUR","name":"김소현","role":"뷰티스트","belt":"화이트","phone":"010-6557-0654","branchId":"BaAb6uxad8u1"},{"id":"eRsx2O3EcFQN","name":"권은정","role":"뷰티스트","belt":"골드","phone":"010-8217-0010","branchId":"cxGzGihXzGX2"},{"id":"I7XKJfrBVCtc","name":"천재원","role":"뷰티스트","belt":"레드","phone":"010-9139-1664","branchId":"cxGzGihXzGX2"},{"id":"NIjr4IOf_o2F","name":"최우영","role":"뷰티스트","belt":"옐로우","phone":"010-9101-4310","branchId":"cxGzGihXzGX2"},{"id":"WsWo1zVEUUSR","name":"조윤진","role":"뷰티스트","belt":"옐로우","phone":"010-9618-7374","branchId":"cxGzGihXzGX2"},{"id":"EAg5YnR2vQfy","name":"정하윤","role":"뷰티매니저","belt":"화이트","phone":"010-6626-1499","branchId":"cxGzGihXzGX2"},{"id":"_MbaobB9pPfc","name":"양채아","role":"뷰티스트","belt":"화이트","phone":"010-9485-4829","branchId":"cxGzGihXzGX2"},{"id":"2ppxO6zq4Wy0","name":"김지우","role":"뷰티스트","belt":"화이트","phone":"010-9525-7058","branchId":"cxGzGihXzGX2"},{"id":"u9QTXpUaDD8s","name":"조지아","role":"뷰티스트","belt":"골드","phone":"010-6371-1482","branchId":"q7WKu-P3R88H"},{"id":"0z0VCpDPDFd_","name":"최지원","role":"뷰티매니저","belt":"실버","phone":"010-6630-0296","branchId":"q7WKu-P3R88H"},{"id":"HGcMK9hPqfd1","name":"전유정","role":"뷰티매니저","belt":"퍼플","phone":"010-4193-1254","branchId":"q7WKu-P3R88H"},{"id":"Hk_AVEMUuxKs","name":"박서희","role":"뷰티스트","belt":"옐로우","phone":"010-9744-5592","branchId":"q7WKu-P3R88H"},{"id":"dXuOxC1tOJTF","name":"김미정","role":"뷰티스트","belt":"옐로우","phone":"010-9584-0404","branchId":"q7WKu-P3R88H"},{"id":"I7JhVN1SYxHV","name":"박재희","role":"뷰티스트","belt":"화이트","phone":"010-8361-9771","branchId":"q7WKu-P3R88H"},{"id":"jSIaZQ97QUPS","name":"임채은","role":"뷰티스트","belt":"화이트","phone":"010-2318-3936","branchId":"q7WKu-P3R88H"},{"id":"wGQOTBHCrC2p","name":"오예지","role":"뷰티스트","belt":"골드","phone":"010-5713-4860","branchId":"Z3iyoOnNKupp"},{"id":"muei9bCl5LnU","name":"박예진a","role":"뷰티스트","belt":"블랙","phone":"010-4252-1264","branchId":"Z3iyoOnNKupp"},{"id":"f1TeJtbBxN_v","name":"박가영","role":"뷰티스트","belt":"레드","phone":"010-9486-9062","branchId":"Z3iyoOnNKupp"},{"id":"MN89bSIbB-ma","name":"이해령","role":"뷰티스트","belt":"블루","phone":"010-9251-1286","branchId":"Z3iyoOnNKupp"},{"id":"Psym6smPA3nV","name":"조연주","role":"뷰티스트","belt":"블루","phone":"010-2409-2446","branchId":"Z3iyoOnNKupp"},{"id":"q5lX0uitiz-8","name":"김정현","role":"뷰티스트","belt":"화이트","phone":"010-4757-3924","branchId":"Z3iyoOnNKupp"},{"id":"tLXZ0I4XdYtV","name":"김혜승","role":"뷰티스트","belt":"화이트","phone":"010-6707-9597","branchId":"Z3iyoOnNKupp"},{"id":"uZbvVbO-4Sjc","name":"조한비","role":"뷰티스트","belt":"화이트","phone":"010-8192-8786","branchId":"Z3iyoOnNKupp"},{"id":"t-DaG1cbeiYW","name":"안소정","role":"뷰티스트","belt":"화이트","phone":"010-5755-6873","branchId":"Z3iyoOnNKupp"},{"id":"xBl5wdUZkBHn","name":"박서연","role":"뷰티스트","belt":"골드","phone":"010-7471-3635","branchId":"SZtcru8zXzbg"},{"id":"jVC_r4Fm7gfF","name":"김현정","role":"뷰티스트","belt":"레드","phone":"010-8372-2933","branchId":"SZtcru8zXzbg"},{"id":"z-kRfh-Zc0xo","name":"박보민","role":"뷰티매니저","belt":"블랙","phone":"010-9372-6331","branchId":"SZtcru8zXzbg"},{"id":"5NbhXTapQ63Y","name":"권은지","role":"뷰티스트","belt":"퍼플","phone":"010-7628-8123","branchId":"SZtcru8zXzbg"},{"id":"37ufHHCLUDMD","name":"박세빈","role":"뷰티매니저","belt":"실버","phone":"010-4756-1816","branchId":"SZtcru8zXzbg"},{"id":"EUEvfAlFwa_n","name":"박세진","role":"뷰티스트","belt":"옐로우","phone":"010-8321-7260","branchId":"SZtcru8zXzbg"},{"id":"_B2t2BwNxKDk","name":"오윤정","role":"뷰티스트","belt":"화이트","phone":"010-8546-8803","branchId":"SZtcru8zXzbg"},{"id":"-igM3PatgQMJ","name":"최아영","role":"뷰티스트","belt":"퍼플","phone":"010-4074-2954","branchId":"SZtcru8zXzbg"},{"id":"dKSKsQ0nwJCx","name":"윤지은","role":"뷰티스트","belt":"화이트","phone":"","branchId":"SZtcru8zXzbg"},{"id":"lC0ysyCMpOvO","name":"공예은","role":"뷰티스트","belt":"화이트","phone":"","branchId":"SZtcru8zXzbg"},{"id":"-E77MbQc_qua","name":"김미라","role":"뷰티스트","belt":"블랙","phone":"010-4188-2649","branchId":"2m-NGz6Nhx4u"},{"id":"Wm22EqpzTpso","name":"박지연","role":"뷰티스트","belt":"레드","phone":"010-7671-4135","branchId":"2m-NGz6Nhx4u"},{"id":"aGeFDxEejXTb","name":"하지윤","role":"뷰티스트","belt":"퍼플","phone":"010-9483-4863","branchId":"2m-NGz6Nhx4u"},{"id":"qcM-dI82yW8j","name":"정지호","role":"뷰티스트","belt":"옐로우","phone":"010-6599-2736","branchId":"2m-NGz6Nhx4u"},{"id":"LIghWc4Spzbu","name":"김은빈","role":"뷰티스트","belt":"화이트","phone":"010-9923-9762","branchId":"2m-NGz6Nhx4u"},{"id":"-kEC1MM4rQjT","name":"표정","role":"뷰티스트","belt":"골드","phone":"010-3672-2782","branchId":"h7nzpEsW3Ygs"},{"id":"dKuBnyK2lmMY","name":"오예람","role":"뷰티스트","belt":"옐로우","phone":"010-4856-2092","branchId":"h7nzpEsW3Ygs"},{"id":"X8lGJMmXuXfU","name":"강지오","role":"뷰티스트","belt":"화이트","phone":"010-7408-2460","branchId":"h7nzpEsW3Ygs"}],

  initSampleData() {
    const storedVer = this.load(this.KEYS.DATA_VER);
    if (storedVer === this.DATA_VERSION) return;

    // 버전이 다르면 지점·직원 데이터만 실제 데이터로 교체
    this.saveBranches(this.REAL_BRANCHES);
    this.saveEmployees(this.REAL_EMPLOYEES);
    this.save(this.KEYS.DATA_VER, this.DATA_VERSION);
  }
};
