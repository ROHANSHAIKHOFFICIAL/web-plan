// ===== Big Marketer Web Planning Studio — App Logic =====

document.addEventListener('DOMContentLoaded', () => {
    // ===== State =====
    let currentStep = 1;
    const totalSteps = 4;

    // ===== DOM Elements =====
    const progressFill = document.getElementById('progressFill');
    const progressSteps = document.querySelectorAll('.progress-step');
    const formSections = document.querySelectorAll('.form-section');
    const reportModal = document.getElementById('reportModal');
    const reportContent = document.getElementById('reportContent');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    // ===== Theme Toggle =====
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('bigmarketer-theme', next);
    });

    // Restore saved theme
    const savedTheme = localStorage.getItem('bigmarketer-theme');
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    // ===== Navigation =====
    function goToStep(step) {
        if (step < 1 || step > totalSteps) return;

        // Mark previous steps as completed
        for (let i = 1; i < step; i++) {
            progressSteps[i - 1].classList.add('completed');
            progressSteps[i - 1].classList.remove('active');
        }

        // Deactivate all
        formSections.forEach(s => s.classList.remove('active'));
        progressSteps.forEach(s => {
            if (!s.classList.contains('completed')) {
                s.classList.remove('active');
            }
        });

        // Activate current
        document.getElementById(`step${step}`).classList.add('active');
        progressSteps[step - 1].classList.add('active');
        progressSteps[step - 1].classList.remove('completed');

        // Update progress bar
        progressFill.style.width = `${(step / totalSteps) * 100}%`;

        currentStep = step;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Progress step clicks
    progressSteps.forEach(btn => {
        btn.addEventListener('click', () => {
            const step = parseInt(btn.dataset.step);
            goToStep(step);
        });
    });

    // Next buttons
    document.querySelectorAll('.btn-next').forEach(btn => {
        btn.addEventListener('click', () => {
            const next = parseInt(btn.dataset.next);
            goToStep(next);
        });
    });

    // Prev buttons
    document.querySelectorAll('.btn-prev').forEach(btn => {
        btn.addEventListener('click', () => {
            const prev = parseInt(btn.dataset.prev);
            goToStep(prev);
        });
    });

    // ===== Add Custom Page =====
    document.getElementById('addCustomPage').addEventListener('click', () => {
        const list = document.getElementById('customPagesList');
        const item = document.createElement('div');
        item.className = 'dynamic-item';
        item.innerHTML = `
            <div class="form-grid" style="gap: 12px;">
                <div class="form-group">
                    <label>Page Name</label>
                    <input type="text" placeholder="e.g., Case Studies" class="form-input custom-page-name">
                </div>
                <div class="form-group">
                    <label>Parent Page</label>
                    <input type="text" placeholder="e.g., Services" class="form-input custom-page-parent">
                </div>
                <div class="form-group">
                    <label>Page Purpose</label>
                    <input type="text" placeholder="Brief description..." class="form-input custom-page-desc">
                </div>
            </div>
        `;
        item.style.opacity = '0';
        item.style.transform = 'translateY(-10px)';
        list.appendChild(item);
        requestAnimationFrame(() => {
            item.style.transition = 'all 0.3s ease';
            item.style.opacity = '1';
            item.style.transform = 'translateY(0)';
        });
    });

    // ===== Sortable Drag & Drop =====
    const sortableList = document.getElementById('homepageSections');
    let dragItem = null;

    sortableList.addEventListener('dragstart', (e) => {
        dragItem = e.target.closest('.sortable-item');
        if (dragItem) {
            dragItem.style.opacity = '0.5';
        }
    });

    sortableList.addEventListener('dragend', (e) => {
        if (dragItem) {
            dragItem.style.opacity = '1';
            dragItem = null;
        }
    });

    sortableList.addEventListener('dragover', (e) => {
        e.preventDefault();
        const target = e.target.closest('.sortable-item');
        if (target && target !== dragItem) {
            const rect = target.getBoundingClientRect();
            const after = e.clientY > rect.top + rect.height / 2;
            if (after) {
                target.parentNode.insertBefore(dragItem, target.nextSibling);
            } else {
                target.parentNode.insertBefore(dragItem, target);
            }
        }
    });

    // Enable drag on sortable items
    document.querySelectorAll('.sortable-item').forEach(item => {
        item.setAttribute('draggable', 'true');
    });

    // ===== Collect Form Data =====
    function collectData() {
        const data = {};

        // Step 1: Requirements
        data.projectName = document.getElementById('projectName').value;
        data.projectType = document.getElementById('projectType').value;
        data.industry = document.getElementById('industry').value;
        data.projectDescription = document.getElementById('projectDescription').value;
        data.existingWebsite = document.getElementById('existingWebsite').value;
        data.deadline = document.getElementById('deadline').value;
        data.audienceAge = document.getElementById('audienceAge').value;
        data.audienceLocation = document.getElementById('audienceLocation').value;
        data.audienceTypes = getCheckedValues('audienceType');
        data.audiencePain = document.getElementById('audiencePain').value;
        data.goals = getCheckedValues('goals');
        data.kpis = document.getElementById('kpis').value;
        data.budget = document.getElementById('budget').value;
        data.timeline = document.getElementById('timeline').value;
        data.contentReady = getCheckedValues('content');
        data.competitor1 = document.getElementById('competitor1').value;
        data.competitor2 = document.getElementById('competitor2').value;
        data.competitor3 = document.getElementById('competitor3').value;
        data.inspiration = document.getElementById('inspiration').value;
        data.competitorNotes = document.getElementById('competitorNotes').value;
        data.features = getCheckedValues('features');
        data.additionalFeatures = document.getElementById('additionalFeatures').value;

        // Step 2: Sitemap
        data.pages = getCheckedValues('pages');
        data.customPages = getCustomPages();
        data.navStyle = document.getElementById('navStyle').value;
        data.footerSections = getSelectedOptions('footerSections');
        data.sitemapNotes = document.getElementById('sitemapNotes').value;

        // Step 3: Wireframe
        data.designStyle = document.getElementById('designStyle').value;
        data.colorPrimary = document.getElementById('colorPrimary').value;
        data.colorSecondary = document.getElementById('colorSecondary').value;
        data.colorAccent = document.getElementById('colorAccent').value;
        data.fontPreference = document.getElementById('fontPreference').value;
        data.darkMode = document.getElementById('darkMode').value;
        data.layoutType = document.getElementById('layoutType').value;
        data.responsiveReq = document.getElementById('responsiveReq').value;
        data.homepageSections = getHomepageSections();
        data.animations = getCheckedValues('animations');

        // Step 4: Tech Stack
        data.frontendFramework = document.getElementById('frontendFramework').value;
        data.cssFramework = document.getElementById('cssFramework').value;
        data.stateManagement = document.getElementById('stateManagement').value;
        data.animationLib = document.getElementById('animationLib').value;
        data.backendLang = document.getElementById('backendLang').value;
        data.database = document.getElementById('database').value;
        data.apiStyle = document.getElementById('apiStyle').value;
        data.authMethod = document.getElementById('authMethod').value;
        data.hosting = document.getElementById('hosting').value;
        data.cicd = document.getElementById('cicd').value;
        data.versionControl = document.getElementById('versionControl').value;
        data.monitoring = document.getElementById('monitoring').value;
        data.integrations = getCheckedValues('integrations');
        data.otherIntegrations = document.getElementById('otherIntegrations').value;
        data.seo = getCheckedValues('seo');

        return data;
    }

    function getCheckedValues(name) {
        return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`))
            .map(cb => cb.value);
    }

    function getSelectedOptions(id) {
        const select = document.getElementById(id);
        return Array.from(select.selectedOptions).map(o => o.value);
    }

    function getCustomPages() {
        const pages = [];
        document.querySelectorAll('.dynamic-item').forEach(item => {
            const name = item.querySelector('.custom-page-name')?.value;
            const parent = item.querySelector('.custom-page-parent')?.value;
            const desc = item.querySelector('.custom-page-desc')?.value;
            if (name) pages.push({ name, parent, desc });
        });
        return pages;
    }

    function getHomepageSections() {
        const sections = [];
        document.querySelectorAll('.sortable-item').forEach(item => {
            const checked = item.querySelector('input[type="checkbox"]').checked;
            if (checked) {
                sections.push(item.dataset.section);
            }
        });
        return sections;
    }

    // ===== Generate Report =====
    function generateReport() {
        const data = collectData();
        const now = new Date();
        const dateStr = now.toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric'
        });
        const timeStr = now.toLocaleTimeString('en-US', {
            hour: '2-digit', minute: '2-digit'
        });

        const val = (v) => v || '<span class="report-value empty">Not specified</span>';
        const tags = (arr, cls = '') => arr.length > 0
            ? `<div class="report-tags">${arr.map(a => `<span class="report-tag ${cls}">${a}</span>`).join('')}</div>`
            : '<span class="report-value empty">None selected</span>';

        let competitors = [data.competitor1, data.competitor2, data.competitor3].filter(Boolean);

        let customPagesHTML = '';
        if (data.customPages.length > 0) {
            customPagesHTML = `
                <div class="report-item full-width">
                    <div class="report-label">Custom Pages</div>
                    <div class="report-value">
                        <table style="width:100%; border-collapse:collapse; margin-top:8px;">
                            <tr style="border-bottom:1px solid var(--border-color);">
                                <th style="text-align:left; padding:6px 8px; font-size:0.75rem; color:var(--text-muted); text-transform:uppercase;">Page</th>
                                <th style="text-align:left; padding:6px 8px; font-size:0.75rem; color:var(--text-muted); text-transform:uppercase;">Parent</th>
                                <th style="text-align:left; padding:6px 8px; font-size:0.75rem; color:var(--text-muted); text-transform:uppercase;">Purpose</th>
                            </tr>
                            ${data.customPages.map(p => `
                                <tr style="border-bottom:1px solid var(--border-color);">
                                    <td style="padding:6px 8px; font-size:0.85rem;">${p.name}</td>
                                    <td style="padding:6px 8px; font-size:0.85rem; color:var(--text-secondary);">${p.parent || '—'}</td>
                                    <td style="padding:6px 8px; font-size:0.85rem; color:var(--text-secondary);">${p.desc || '—'}</td>
                                </tr>
                            `).join('')}
                        </table>
                    </div>
                </div>
            `;
        }

        const html = `
            <!-- Report Header -->
            <div class="report-header-block">
                <h1>🚀 Web Planning Report</h1>
                <p>${val(data.projectName)}</p>
                <div class="report-date">Generated on ${dateStr} at ${timeStr}</div>
            </div>

            <!-- Section 1: Requirements -->
            <div class="report-section">
                <div class="report-section-title">📋 1. Requirement Gathering</div>

                <div style="margin-bottom:16px; font-weight:600; color:var(--text-secondary); font-size:0.8rem; text-transform:uppercase; letter-spacing:0.5px;">Project Overview</div>
                <div class="report-grid">
                    <div class="report-item">
                        <div class="report-label">Project Name</div>
                        <div class="report-value">${val(data.projectName)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Website Type</div>
                        <div class="report-value">${val(data.projectType)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Industry / Niche</div>
                        <div class="report-value">${val(data.industry)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Expected Launch</div>
                        <div class="report-value">${data.deadline ? new Date(data.deadline).toLocaleDateString('en-US', {year:'numeric',month:'long',day:'numeric'}) : '<span class="report-value empty">Not set</span>'}</div>
                    </div>
                    <div class="report-item full-width">
                        <div class="report-label">Project Description</div>
                        <div class="report-value">${val(data.projectDescription)}</div>
                    </div>
                    ${data.existingWebsite ? `
                    <div class="report-item full-width">
                        <div class="report-label">Existing Website</div>
                        <div class="report-value"><a href="${data.existingWebsite}" target="_blank" style="color:var(--accent-purple);">${data.existingWebsite}</a></div>
                    </div>` : ''}
                </div>

                <div style="margin:20px 0 16px; font-weight:600; color:var(--text-secondary); font-size:0.8rem; text-transform:uppercase; letter-spacing:0.5px;">Target Audience</div>
                <div class="report-grid">
                    <div class="report-item">
                        <div class="report-label">Age Group</div>
                        <div class="report-value">${val(data.audienceAge)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Location</div>
                        <div class="report-value">${val(data.audienceLocation)}</div>
                    </div>
                    <div class="report-item full-width">
                        <div class="report-label">Audience Type</div>
                        <div class="report-value">${tags(data.audienceTypes, 'green')}</div>
                    </div>
                    <div class="report-item full-width">
                        <div class="report-label">Pain Points / Needs</div>
                        <div class="report-value">${val(data.audiencePain)}</div>
                    </div>
                </div>

                <div style="margin:20px 0 16px; font-weight:600; color:var(--text-secondary); font-size:0.8rem; text-transform:uppercase; letter-spacing:0.5px;">Goals & Budget</div>
                <div class="report-grid">
                    <div class="report-item full-width">
                        <div class="report-label">Primary Goals</div>
                        <div class="report-value">${tags(data.goals)}</div>
                    </div>
                    <div class="report-item full-width">
                        <div class="report-label">KPIs</div>
                        <div class="report-value">${val(data.kpis)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Budget Range</div>
                        <div class="report-value">${val(data.budget)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Timeline</div>
                        <div class="report-value">${val(data.timeline)}</div>
                    </div>
                    <div class="report-item full-width">
                        <div class="report-label">Content Ready</div>
                        <div class="report-value">${tags(data.contentReady, 'pink')}</div>
                    </div>
                </div>

                ${competitors.length > 0 ? `
                <div style="margin:20px 0 16px; font-weight:600; color:var(--text-secondary); font-size:0.8rem; text-transform:uppercase; letter-spacing:0.5px;">Competitors & Inspiration</div>
                <div class="report-grid">
                    <div class="report-item full-width">
                        <div class="report-label">Competitor Websites</div>
                        <div class="report-value">${competitors.map(c => `<a href="${c}" target="_blank" style="color:var(--accent-purple); display:block; margin-bottom:4px;">${c}</a>`).join('')}</div>
                    </div>
                    ${data.inspiration ? `<div class="report-item full-width"><div class="report-label">Inspiration</div><div class="report-value">${data.inspiration}</div></div>` : ''}
                    ${data.competitorNotes ? `<div class="report-item full-width"><div class="report-label">Notes</div><div class="report-value">${data.competitorNotes}</div></div>` : ''}
                </div>` : ''}

                <div style="margin:20px 0 16px; font-weight:600; color:var(--text-secondary); font-size:0.8rem; text-transform:uppercase; letter-spacing:0.5px;">Required Features</div>
                <div class="report-grid">
                    <div class="report-item full-width">
                        <div class="report-label">Core Features</div>
                        <div class="report-value">${tags(data.features, 'blue')}</div>
                    </div>
                    ${data.additionalFeatures ? `<div class="report-item full-width"><div class="report-label">Additional Features</div><div class="report-value">${data.additionalFeatures}</div></div>` : ''}
                </div>
            </div>

            <!-- Section 2: Sitemap -->
            <div class="report-section">
                <div class="report-section-title">🗺️ 2. Sitemap & Navigation</div>
                <div class="report-grid">
                    <div class="report-item full-width">
                        <div class="report-label">Primary Pages</div>
                        <div class="report-value">${tags(data.pages, 'green')}</div>
                    </div>
                    ${customPagesHTML}
                    <div class="report-item">
                        <div class="report-label">Navigation Style</div>
                        <div class="report-value">${val(data.navStyle)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Footer Sections</div>
                        <div class="report-value">${data.footerSections.length > 0 ? tags(data.footerSections, 'pink') : '<span class="report-value empty">Not selected</span>'}</div>
                    </div>
                    ${data.sitemapNotes ? `<div class="report-item full-width"><div class="report-label">Additional Notes</div><div class="report-value">${data.sitemapNotes}</div></div>` : ''}
                </div>
            </div>

            <!-- Section 3: Wireframe -->
            <div class="report-section">
                <div class="report-section-title">🎨 3. Wireframing & Design</div>
                <div class="report-grid">
                    <div class="report-item">
                        <div class="report-label">Design Aesthetic</div>
                        <div class="report-value">${val(data.designStyle)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Color Palette</div>
                        <div class="report-value">
                            <span class="report-color-swatch" style="background:${data.colorPrimary};"></span> Primary: ${data.colorPrimary}
                            <br>
                            <span class="report-color-swatch" style="background:${data.colorSecondary};"></span> Secondary: ${data.colorSecondary}
                            <br>
                            <span class="report-color-swatch" style="background:${data.colorAccent};"></span> Accent: ${data.colorAccent}
                        </div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Typography</div>
                        <div class="report-value">${val(data.fontPreference)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Dark Mode</div>
                        <div class="report-value">${val(data.darkMode)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Layout Type</div>
                        <div class="report-value">${val(data.layoutType)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Responsive Approach</div>
                        <div class="report-value">${val(data.responsiveReq)}</div>
                    </div>
                    <div class="report-item full-width">
                        <div class="report-label">Homepage Sections (in order)</div>
                        <div class="report-value">
                            ${data.homepageSections.length > 0
                                ? `<ol style="margin:8px 0 0 18px; line-height:1.8;">${data.homepageSections.map(s => `<li>${s}</li>`).join('')}</ol>`
                                : '<span class="report-value empty">None selected</span>'
                            }
                        </div>
                    </div>
                    <div class="report-item full-width">
                        <div class="report-label">Animations & Interactions</div>
                        <div class="report-value">${tags(data.animations, 'pink')}</div>
                    </div>
                </div>
            </div>

            <!-- Section 4: Tech Stack -->
            <div class="report-section">
                <div class="report-section-title">⚙️ 4. Technology Stack</div>

                <div style="margin-bottom:16px; font-weight:600; color:var(--text-secondary); font-size:0.8rem; text-transform:uppercase; letter-spacing:0.5px;">Frontend</div>
                <div class="report-grid">
                    <div class="report-item">
                        <div class="report-label">Framework</div>
                        <div class="report-value">${val(data.frontendFramework)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">CSS Framework</div>
                        <div class="report-value">${val(data.cssFramework)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">State Management</div>
                        <div class="report-value">${val(data.stateManagement)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Animation Library</div>
                        <div class="report-value">${val(data.animationLib)}</div>
                    </div>
                </div>

                <div style="margin:20px 0 16px; font-weight:600; color:var(--text-secondary); font-size:0.8rem; text-transform:uppercase; letter-spacing:0.5px;">Backend & Database</div>
                <div class="report-grid">
                    <div class="report-item">
                        <div class="report-label">Backend</div>
                        <div class="report-value">${val(data.backendLang)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Database</div>
                        <div class="report-value">${val(data.database)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">API Style</div>
                        <div class="report-value">${val(data.apiStyle)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Authentication</div>
                        <div class="report-value">${val(data.authMethod)}</div>
                    </div>
                </div>

                <div style="margin:20px 0 16px; font-weight:600; color:var(--text-secondary); font-size:0.8rem; text-transform:uppercase; letter-spacing:0.5px;">DevOps & Hosting</div>
                <div class="report-grid">
                    <div class="report-item">
                        <div class="report-label">Hosting</div>
                        <div class="report-value">${val(data.hosting)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">CI/CD</div>
                        <div class="report-value">${val(data.cicd)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Version Control</div>
                        <div class="report-value">${val(data.versionControl)}</div>
                    </div>
                    <div class="report-item">
                        <div class="report-label">Monitoring</div>
                        <div class="report-value">${val(data.monitoring)}</div>
                    </div>
                </div>

                <div style="margin:20px 0 16px; font-weight:600; color:var(--text-secondary); font-size:0.8rem; text-transform:uppercase; letter-spacing:0.5px;">Integrations</div>
                <div class="report-grid">
                    <div class="report-item full-width">
                        <div class="report-label">Third-party Integrations</div>
                        <div class="report-value">${tags(data.integrations, 'blue')}</div>
                    </div>
                    ${data.otherIntegrations ? `<div class="report-item full-width"><div class="report-label">Other Integrations</div><div class="report-value">${data.otherIntegrations}</div></div>` : ''}
                    <div class="report-item full-width">
                        <div class="report-label">SEO Requirements</div>
                        <div class="report-value">${tags(data.seo, 'green')}</div>
                    </div>
                </div>
            </div>

            <!-- Summary Footer -->
            <div style="text-align:center; padding:20px; margin-top:16px; border-top:1px solid var(--border-color); color:var(--text-muted); font-size:0.78rem;">
                <p>📄 This report was generated by <strong style="color:var(--accent-purple);">Big Marketer Planning Studio</strong></p>
                <p style="margin-top:4px;">${dateStr} • ${timeStr}</p>
            </div>
        `;

        reportContent.innerHTML = html;
        reportModal.classList.add('active');
    }

    // ===== Report Buttons =====
    document.getElementById('generateReport').addEventListener('click', generateReport);
    document.getElementById('generateReportBtn').addEventListener('click', generateReport);

    document.getElementById('closeModal').addEventListener('click', () => {
        reportModal.classList.remove('active');
    });

    reportModal.addEventListener('click', (e) => {
        if (e.target === reportModal) {
            reportModal.classList.remove('active');
        }
    });

    // Copy Report
    document.getElementById('copyReport').addEventListener('click', () => {
        const reportText = reportContent.innerText;
        navigator.clipboard.writeText(reportText).then(() => {
            showToast('Copied to clipboard!');
        }).catch(() => {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = reportText;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            showToast('Copied to clipboard!');
        });
    });

    // Print Report
    document.getElementById('printReport').addEventListener('click', () => {
        window.print();
    });

    // ===== Toast =====
    function showToast(message) {
        toastMessage.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // ===== Save/Load Form Data (LocalStorage) =====
    const STORAGE_KEY = 'bigmarketer-form-data';

    function saveFormData() {
        try {
            const data = collectData();
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            // silently fail
        }
    }

    function loadFormData() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (!saved) return;
            const data = JSON.parse(saved);

            // Restore text / select inputs
            const textFields = [
                'projectName', 'projectType', 'industry', 'projectDescription',
                'existingWebsite', 'deadline', 'audienceAge', 'audienceLocation',
                'audiencePain', 'kpis', 'budget', 'timeline',
                'competitor1', 'competitor2', 'competitor3', 'inspiration',
                'competitorNotes', 'additionalFeatures',
                'navStyle', 'sitemapNotes',
                'designStyle', 'fontPreference', 'darkMode',
                'layoutType', 'responsiveReq',
                'frontendFramework', 'cssFramework', 'stateManagement', 'animationLib',
                'backendLang', 'database', 'apiStyle', 'authMethod',
                'hosting', 'cicd', 'versionControl', 'monitoring',
                'otherIntegrations'
            ];

            textFields.forEach(id => {
                const el = document.getElementById(id);
                if (el && data[id]) el.value = data[id];
            });

            // Restore colors
            if (data.colorPrimary) document.getElementById('colorPrimary').value = data.colorPrimary;
            if (data.colorSecondary) document.getElementById('colorSecondary').value = data.colorSecondary;
            if (data.colorAccent) document.getElementById('colorAccent').value = data.colorAccent;

            // Restore checkboxes
            const checkboxGroups = [
                'audienceType', 'goals', 'content', 'features',
                'pages', 'animations', 'integrations', 'seo'
            ];

            checkboxGroups.forEach(name => {
                if (data[name] || data[name + 's']) {
                    const values = data[name] || data[name + 's'] || [];
                    document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
                        cb.checked = values.includes(cb.value);
                    });
                }
            });

            // Restore multi-select
            if (data.footerSections) {
                const sel = document.getElementById('footerSections');
                Array.from(sel.options).forEach(opt => {
                    opt.selected = data.footerSections.includes(opt.value);
                });
            }

        } catch (e) {
            // silently fail
        }
    }

    // Auto-save on input change
    document.addEventListener('input', debounce(saveFormData, 500));
    document.addEventListener('change', debounce(saveFormData, 300));

    // Load on startup
    loadFormData();

    // Debounce helper
    function debounce(fn, delay) {
        let timer;
        return function (...args) {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), delay);
        };
    }

    // ===== Keyboard shortcuts =====
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && reportModal.classList.contains('active')) {
            reportModal.classList.remove('active');
        }
    });
});
